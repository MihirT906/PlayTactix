# Pulls a window of one match's tracking and event data into a TS module for the hero video.
# Run from the repo root with the databallpy conda env:
#   python video/scripts/extract_match_window.py <match_id> <first_frame> <last_frame> <ExportName> <out.ts>
# The module exports one object: positions at 10 Hz (gaps interpolated), the ball, the events the app draws
# (passing options, off-ball runs, possessions, engagements), the real Moments cards in the window, the teams' kits,
# and the period the window is in, so the video can show the match clock.
import json, math, sys
import pandas as pd

sys.path.insert(0, 'backend')
from services.key_moments_service import KeyMomentsService

mid, F0, F1, name, out_path = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]

meta = json.load(open(f'data/meta_data_{mid}.json'))
t = pd.read_parquet(f'data/tracking_data_{mid}.parquet')
t = t[(t.frame_id >= F0) & (t.frame_id <= F1)].sort_values('frame_id').reset_index(drop=True)
assert len(t) == F1 - F0 + 1, len(t)
e = pd.read_parquet(f'data/events_data_{mid}.parquet')

period = next(p for p in meta['match_periods'] if p['start_frame'] <= F0 <= p['end_frame'])
pl = {p['id']: p for p in meta['players']}
players = []
for c in t.columns:
    if c.endswith('_x') and (c.startswith('home_') or c.startswith('away_')):
        side, pid = c.split('_')[0], int(c.split('_')[1])
        xs = t[c]
        if xs.notna().sum() == 0:
            continue
        ys = t[f'{side}_{pid}_y']
        p = pl[pid]
        xs = xs.interpolate(limit_direction='both')
        ys = ys.interpolate(limit_direction='both')
        players.append(dict(id=pid, team='h' if side == 'home' else 'a', num=p['number'], name=p['short_name'],
                            role=p['player_role']['acronym'], x=[round(v, 2) for v in xs], y=[round(v, 2) for v in ys]))
players.sort(key=lambda p: (p['team'], p['num']))
bx = t.ball_x.interpolate(limit_direction='both')
by = t.ball_y.interpolate(limit_direction='both')
bz = t.ball_z.interpolate(limit_direction='both').fillna(0)

w = e[(e.frame_end >= F0) & (e.frame_start <= F1)]


def ev(rows, extra):
    out = []
    for _, r in rows.sort_values('frame_start').iterrows():
        d = dict(player=int(r.player_id), start=int(r.frame_start), end=int(r.frame_end))
        for k, f in extra.items():
            v = f(r)
            d[k] = None if v is None or (isinstance(v, float) and math.isnan(v)) else v
        out.append(d)
    return out


options = ev(w[w.event_type == 'passing_option'], {'carrier': lambda r: int(r.player_in_possession_id), 'p': lambda r: round(float(r.xpass_completion), 4)})
runs = ev(w[w.event_type == 'off_ball_run'], {'subtype': lambda r: r.event_subtype, 'xt': lambda r: round(float(r.xthreat), 4)})
poss = ev(w[w.event_type == 'player_possession'], {'endType': lambda r: r.end_type})
press = ev(w[w.event_type == 'on_ball_engagement'], {'subtype': lambda r: r.event_subtype})

# The real Moments cards that start in the window, as the app lists them.
fmt = lambda v: v.replace('defending_', 'Def. ').replace('_', ' ').title()
acr = {meta['home_team']['id']: meta['home_team']['acronym'], meta['away_team']['id']: meta['away_team']['acronym']}
moments = []
for p in KeyMomentsService()._get_all_pops(e):
    if not (F0 - 400 <= p['frame_start'] <= F1):
        continue
    d = round(p['duration_seconds'])
    outcome = ('Goal' if p['has_shot'] else 'Led to goal') if p['lead_to_goal'] else (('Shot' if p['has_shot'] else 'Led to shot') if (p['lead_to_shot'] or p['has_shot']) else None)
    chain = list(p['players'])
    end = {'shot': 'shot', 'possession_loss': 'lost possession', 'foul_suffered': 'won foul', 'clearance': 'cleared'}.get(p['end_type'])
    if len(chain) > 4:
        chain = chain[:2] + [f'+{len(chain) - 4}'] + chain[-2:]
    team = acr[p['team_id']]
    moments.append(dict(time=p['time_start'], len='<1s' if d < 1 else f'{d}s', outcome=outcome, team=team,
                        other=[a for a in acr.values() if a != team][0], attack=fmt(p['team_in_possession_phase_type']),
                        defend=fmt(p['team_out_of_possession_phase_type']), chain=chain, end=end,
                        start=int(p['frame_start']), stop=int(p['frame_end'])))

out = {
    'matchId': mid,
    'F0': F0,
    'periodStartFrame': period['start_frame'],
    'periodStartClock': 0 if period['period'] == 1 else 45 * 60,
    'teams': {
        'h': {'name': meta['home_team']['short_name'], 'acronym': meta['home_team']['acronym'], 'shirt': meta['home_team_kit']['jersey_color'], 'number': meta['home_team_kit']['number_color']},
        'a': {'name': meta['away_team']['short_name'], 'acronym': meta['away_team']['acronym'], 'shirt': meta['away_team_kit']['jersey_color'], 'number': meta['away_team_kit']['number_color']},
    },
    'players': players,
    'ball': {'x': [round(v, 2) for v in bx], 'y': [round(v, 2) for v in by], 'z': [round(v, 2) for v in bz]},
    'options': options, 'runs': runs, 'possessions': poss, 'engagements': press, 'moments': moments,
}
src = (f"// Generated from match {mid} ({meta['home_team']['short_name']} v {meta['away_team']['short_name']}) by\n"
       f"// video/scripts/extract_match_window.py (run from the repo root). Frames {F0}-{F1} at 10 Hz. Positions in metres,\n"
       "// as the app plots them.\n"
       f"export const {name} = {json.dumps(out, separators=(',', ':'), ensure_ascii=False)} as const\n")
open(out_path, 'w').write(src)
print(name, len(players), 'players,', len(moments), 'moments:', [(m['time'], m['len'], m['outcome'], m['team'], m['attack'], m['chain']) for m in moments])
print('runs', [(r['player'], r['subtype'], r['start'], r['end'], r['xt']) for r in runs])
