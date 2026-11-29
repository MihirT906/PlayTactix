// Perth's winner at Brisbane (match 1925299, 68:13-68:28), from the real tracking and event data in
// perthGoalData.ts. Everything here is a pure function of `df`, a fractional tracking frame (10 per second), so any
// shot can play, pause, scrub or replay the move.
//
// Coordinates are metres as the app plots them: x along the pitch, y across with +y at the top of the plot.
// Perth (away, 'a', white) attack towards -x; Brisbane (home, 'h', orange) towards +x.
import type { Pt } from '../anim'
import { DATA } from './perthGoalData'

export type Side = 'h' | 'a'

export const F0 = DATA.F0
export const F_LAST = F0 + DATA.ball.x.length - 1

export const PLAYERS = DATA.players.map((p) => ({ id: p.id, team: p.team as Side, num: p.num, name: p.name, role: p.role }))
const INDEX = new Map(DATA.players.map((p, i) => [p.id as number, i]))
const indexOf = (id: number) => INDEX.get(id) ?? -1
export const byNum = (team: Side, num: number) => PLAYERS.findIndex((p) => p.team === team && p.num === num)

export const RISDON = byNum('a', 19)
export const CARLUCCIO = byNum('a', 17)
export const WILLIAMS = byNum('a', 9)
export const NGO = byNum('a', 26)
export const BLAIR = byNum('a', 14)
export const BURKE_GILROY = byNum('h', 21)
export const OSHEA = byNum('h', 26)

/** The team colours from the match's kits, as the app uses them. */
export const KIT: Record<Side, { shirt: string; number: string; acronym: string }> = {
  h: { shirt: '#ff8000', number: '#ffffff', acronym: 'BRR' },
  a: { shirt: '#ffffff', number: '#000000', acronym: 'PER' },
}

/** The app's name tag for a focused player, e.g. "#19 J. Risdon". */
export const focusLabel = (i: number) => `#${PLAYERS[i].num} ${PLAYERS[i].name}`

// ---------------- Frames and the clock ----------------

const SECOND_HALF_START = 30250
/** Match clock in seconds at a frame. */
export const clockAt = (df: number) => 45 * 60 + (df - SECOND_HALF_START) / 10
/** The frame at a match clock time. */
export const frameAt = (min: number, sec: number) => SECOND_HALF_START + (min * 60 + sec - 45 * 60) * 10
/** m:ss, or m:ss.s with `tenths`. */
export function fmtClock(df: number, tenths = false) {
  const s = clockAt(df)
  const whole = Math.floor(s + 1e-6)
  const base = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
  return tenths ? `${base}.${Math.floor((s - whole) * 10 + 1e-6)}` : base
}

// Key frames of the move (see video/breakdowns/02-the-overlap.md).
export const F = {
  clipStart: 44180, // the Moments card's clip starts here (68:13.0), 3s before the move
  pass: 44202, // Williams plays it right (68:15.2)
  overlap: 44210, // Risdon's overlap begins (68:16.0)
  carry: 44230, // Carluccio receives (68:18.0)
  release: 44267, // Carluccio passes to Risdon (68:21.7)
  byline: 44283, // Risdon receives by the byline (68:23.3)
  goal: 44303, // Williams scores (68:25.3)
  clipEnd: 44333, // the clip ends (68:28.3)
}

// ---------------- Positions ----------------

function sample(arr: readonly number[], df: number) {
  const t = Math.min(arr.length - 1, Math.max(0, df - F0))
  const i = Math.floor(t)
  const j = Math.min(arr.length - 1, i + 1)
  return arr[i] + (arr[j] - arr[i]) * (t - i)
}

export function playerPos(i: number, df: number): Pt {
  const p = DATA.players[i]
  return { x: sample(p.x, df), y: sample(p.y, df) }
}

export function ballPos(df: number): Pt & { z: number } {
  return { x: sample(DATA.ball.x, df), y: sample(DATA.ball.y, df), z: sample(DATA.ball.z, df) }
}

// ---------------- Events ----------------

const at = (df: number) => Math.round(df)
const within = (e: { start: number; end: number }, df: number) => at(df) >= e.start && at(df) <= e.end

/** Who has the ball (a player_possession event covers the frame), or null. */
export function holderAt(df: number): number | null {
  const e = DATA.possessions.find((p) => within(p, df))
  return e ? indexOf(e.player) : null
}

/** The passing options the app draws at a frame: from the player on the ball, with the chance each pass is completed. */
export function optionsAt(df: number): { from: number; to: number; p: number }[] {
  return DATA.options
    .filter((o) => within(o, df) && o.p !== null)
    .map((o) => ({ from: indexOf(o.carrier), to: indexOf(o.player), p: o.p as number }))
    .filter((o) => o.from >= 0 && o.to >= 0)
}

/** Defenders engaging the ball at a frame. */
export const pressersAt = (df: number) => DATA.engagements.filter((e) => within(e, df)).map((e) => indexOf(e.player))

export type Run = { player: number; start: number; end: number; subtype: string; xt: number }
/** Perth's off-ball runs that overlap the clip, as the Event Map (Runs, This clip) lists them. */
export const RUNS: Run[] = DATA.runs
  .filter((r) => r.end >= F.clipStart && r.start <= F.clipEnd)
  .map((r) => ({ player: indexOf(r.player), start: r.start, end: r.end, subtype: r.subtype as string, xt: (r.xt ?? 0) as number }))

/** The runs in progress at a frame (for Broadcast's dashed run marker). */
export const runsAt = (df: number) => RUNS.filter((r) => within(r, df))

// ---------------- Moments ----------------

export type Moment = {
  time: string
  len: string
  outcome: string | null
  team: string
  attack: string
  defend: string
  chain: string[]
  end: string | null
  start: number
  stop: number
}
export const MOMENTS: Moment[] = DATA.moments.map((m) => ({ ...m, chain: [...m.chain] })) as Moment[]
export const GOAL_MOMENT = MOMENTS.findIndex((m) => m.time === '68:16')
