// Made-up plays, keyframed by hand, wrapped to look exactly like a window of real match data (./match.ts), so the
// hero's Tapp'd plot (HeroPitch), timeline and payoff can draw them. Times in a play are seconds from its start; the
// plot asks for a fractional tracking frame df, 10 per second, from frame 0.
//
// Coordinates are metres as the app plots them: x along the pitch, y across with +y at the top. The home side ('h')
// attacks towards +x.
import type { Pt } from '../anim'
import { type Keys, spline } from '../act3/play'
import type { MatchData, Moment, Run, Side } from './match'

/** A player by team and shirt number, e.g. 'h7'. */
export type Who = `${Side}${number}`

/** The ball: held by a player from `t` until `until` (or just touched at `t`), or arriving at a point at `t`.
 * Between touches it travels in a straight line, lifted to `lift` metres at its peak (a cross). */
export type Touch = { t: number; who: Who; until?: number; lift?: number } | { t: number; at: Pt; lift?: number }

export type PlaySpec = {
  /** Match clock (seconds) at t = 0, for the timeline's ruler. */
  clock0: number
  teams: MatchData['teams']
  players: { who: Who; name?: string; keys: Keys }[]
  ball: Touch[]
  /** Passing options the app would draw, with their chance of success. */
  options?: { from: Who; to: Who; p: number; t0: number; t1: number }[]
  /** Off-ball runs, for the Insights run track. */
  runs?: { who: Who; t0: number; t1: number; xt: number }[]
  moments?: Moment[]
  /** How much each player drifts about their path, in metres. */
  sway?: number
}

const teamOf = (w: Who) => w[0] as Side
const numOf = (w: Who) => Number(w.slice(1))
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

export function makePlay(spec: PlaySpec): MatchData {
  const players = spec.players.map((p, i) => ({ id: i + 1, team: teamOf(p.who), num: numOf(p.who), name: p.name ?? '', role: '' }))
  const index = (w: Who) => spec.players.findIndex((p) => p.who === w)
  const sway = spec.sway ?? 0.45
  const end = Math.max(...spec.players.flatMap((p) => p.keys.map((k) => k[0])), ...spec.ball.map((b) => ('until' in b && b.until) || b.t))

  const playerAt = (i: number, t: number): Pt => {
    const p = spline(t, spec.players[i].keys)
    const s = spec.players[i].keys.length === 1 ? sway * 0.4 : sway
    return { x: p.x + s * Math.sin(t * 1.9 + i * 1.7), y: p.y + s * Math.sin(t * 1.3 + i * 2.3) }
  }
  const foot = (w: Who, t: number): Pt => {
    const p = playerAt(index(w), t)
    return { x: p.x + (teamOf(w) === 'h' ? 0.8 : -0.8), y: p.y }
  }
  const touchAt = (b: Touch, t: number): Pt => ('who' in b ? foot(b.who, t) : b.at)
  const leaves = (b: Touch) => ('who' in b ? (b.until ?? b.t) : b.t)

  const ballAt = (t: number): Pt & { z: number } => {
    const B = spec.ball
    if (t <= B[0].t) return { ...touchAt(B[0], t), z: 0 }
    for (let i = 0; i < B.length; i++) {
      const b = B[i]
      if (t >= b.t && t <= leaves(b)) return { ...touchAt(b, t), z: 0 }
      const next = B[i + 1]
      if (next && t > leaves(b) && t < next.t) {
        const u = (t - leaves(b)) / (next.t - leaves(b))
        const lift = next.lift ?? 0
        return { ...lerpPt(touchAt(b, leaves(b)), touchAt(next, next.t), u), z: lift * 4 * u * (1 - u) }
      }
    }
    const last = B[B.length - 1]
    return { ...touchAt(last, t), z: 0 }
  }

  const df2t = (df: number) => df / 10
  const runs: Run[] = (spec.runs ?? []).map((r) => ({ player: index(r.who), start: r.t0 * 10, end: r.t1 * 10, subtype: 'run', xt: r.xt }))
  const clockAt = (df: number) => spec.clock0 + df / 10

  return {
    id: 0,
    F0: 0,
    F_LAST: Math.ceil(end * 10),
    teams: spec.teams,
    players,
    byNum: (team: Side, num: number) => players.findIndex((p) => p.team === team && p.num === num),
    kit: (i: number) => spec.teams[players[i].team],
    focusLabel: (i: number) => `#${players[i].num} ${players[i].name}`.trim(),
    playerPos: (i: number, df: number) => playerAt(i, df2t(df)),
    ballPos: (df: number) => ballAt(df2t(df)),
    clockAt,
    frameAt: (min: number, sec: number) => (min * 60 + sec - spec.clock0) * 10,
    fmtClock: (df: number, tenths = false) => {
      const s = clockAt(df)
      const whole = Math.floor(s + 1e-6)
      const base = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
      return tenths ? `${base}.${Math.floor((s - whole) * 10 + 1e-6)}` : base
    },
    holderAt: (df: number) => {
      const t = df2t(df)
      const b = spec.ball.find((x) => 'who' in x && t >= x.t - 0.05 && t <= leaves(x) + 0.05)
      return b && 'who' in b ? index(b.who) : null
    },
    optionsAt: (df: number) => {
      const t = df2t(df)
      return (spec.options ?? []).filter((o) => t >= o.t0 && t <= o.t1).map((o) => ({ from: index(o.from), to: index(o.to), p: o.p }))
    },
    pressersAt: () => [],
    runs,
    runsAt: (df: number) => runs.filter((r) => df >= r.start && df <= r.end).map((r) => ({ player: r.player })),
    moments: spec.moments ?? [],
  }
}
