# Pulls Perth's winner at Brisbane (match 1925299) out of the tracking and event data into a TS module for the hero
# video. Frames 44060-44340 (68:01-68:29), 10 Hz.
import json, sys, math
import pandas as pd
sys.path.insert(0, 'backend')
from services.key_moments_service import KeyMomentsService

F0, F1 = 44060, 44340
meta = json.load(open('data/meta_data_1925299.json'))
t = pd.read_parquet('data/tracking_data_1925299.parquet')
t = t[(t.frame_id >= F0) & (t.frame_id <= F1)].sort_values('frame_id').reset_index(drop=True)
assert len(t) == F1 - F0 + 1, len(t)
e = pd.read_parquet('data/events_data_1925299.parquet')

home_id = meta['home_team']['id']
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
        xs = xs.interpolate(limit_direction='both'); ys = ys.interpolate(limit_direction='both')
        players.append(dict(id=pid, team='h' if side == 'home' else 'a', num=p['number'], name=p['short_name'],
                            role=p['player_role']['acronym'], x=[round(v, 2) for v in xs], y=[round(v, 2) for v in ys]))
players.sort(key=lambda p: (p['team'], p['num']))
bx = t.ball_x.interpolate(limit_direction='both'); by = t.ball_y.interpolate(limit_direction='both'); bz = t.ball_z.interpolate(limit_direction='both').fillna(0)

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

# The real Moments cards around the goal, as the app would list them.
fmt = lambda v: v.replace('defending_', 'Def. ').replace('_', ' ').title().replace('Def. ', 'Def. ')
moments = []
for p in KeyMomentsService()._get_all_pops(e):
    if p['frame_start'] < 30250: continue
    mm, ss = map(int, p['time_start'].split(':'))
    if not (67 * 60 + 20 <= mm * 60 + ss <= 68 * 60 + 20): continue
    d = round(p['duration_seconds'])
    outcome = ('Goal' if p['has_shot'] else 'Led to goal') if p['lead_to_goal'] else (('Shot' if p['has_shot'] else 'Led to shot') if (p['lead_to_shot'] or p['has_shot']) else None)
    chain = list(p['players'])
    end = {'shot': 'shot', 'possession_loss': 'lost possession', 'foul_suffered': 'won foul', 'clearance': 'cleared'}.get(p['end_type'])
    if len(chain) > 4: chain = chain[:2] + [f'+{len(chain) - 4}'] + chain[-2:]
    moments.append(dict(time=p['time_start'], len='<1s' if d < 1 else f'{d}s', outcome=outcome,
                        team='BRR' if p['team_id'] == home_id else 'PER', attack=fmt(p['team_in_possession_phase_type']),
                        defend=fmt(p['team_out_of_possession_phase_type']), chain=chain, end=end,
                        start=int(p['frame_start']), stop=int(p['frame_end'])))

out = {
    'F0': F0, 'players': players, 'ball': {'x': [round(v, 2) for v in bx], 'y': [round(v, 2) for v in by], 'z': [round(v, 2) for v in bz]},
    'options': options, 'runs': runs, 'possessions': poss, 'engagements': press, 'moments': moments,
}
src = ("// Generated from match 1925299 (Brisbane Roar 0-1 Perth Glory) by video/scripts/extract_perth_goal.py\n"
       "// (run from the repo root). Frames 44060-44340 (68:01-68:29) at 10 Hz. Positions in metres, as the app plots them.\n"
       "// Perth (away, 'a') attack towards -x in this half.\n"
       f"export const DATA = {json.dumps(out, separators=(',', ':'), ensure_ascii=False)} as const\n")
open('video/src/match/perthGoalData.ts', 'w').write(src)
print(len(players), [(p['team'], p['num'], p['name'], p['role']) for p in players])
print('runs', [(r['player'], r['subtype'], r['start'], r['end'], r['xt']) for r in runs if r['end'] >= 44180])
print('moments', [(m['time'], m['len'], m['outcome'], m['team'], m['attack'], m['defend'], m['chain'], m['end']) for m in moments])
print('press', press)
