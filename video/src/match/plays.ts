// The made-up plays in the hero (see ./madeUp.ts). Blue (home) attack towards +x; red defend the goal at x = 52.5.
//
// MOVE: Draw on it and Build the clip. Red hold a flat back four at x = 36. Blue 8 slips 7 in behind it, between red's
//   2 and 4; 7 carries to the byline and crosses, and 9 scores at the near post.
// The Add overlays grid, one play per overlay:
//   SWITCH (Pitch Control): blue go from their right-back to the left winger, the long way round red's mid-block.
//   BETWEEN (Voronoi): blue 10 drifts into the space between red's midfield and back four, and gets the ball there.
//   CIRCULATE (Pass Network): blue move it round red's low block.
//   COUNTER (Event Map): blue win it in their own half and score in five passes and carries.
import type { MatchData } from './match'
import { type PlaySpec, makePlay } from './madeUp'

const TEAMS: MatchData['teams'] = {
  h: { name: 'Harbour City', acronym: 'HAR', shirt: '#3B82F6', number: '#ffffff' },
  a: { name: 'Northside', acronym: 'NOR', shirt: '#EF4444', number: '#ffffff' },
}

// ---------------- The move ----------------

const MOVE_SPEC: PlaySpec = {
  clock0: 61 * 60 + 12,
  teams: TEAMS,
  players: [
    { who: 'h1', keys: [[0, -46, 0]] },
    { who: 'h4', keys: [[0, -6, -9], [6, 0, -9]] },
    { who: 'h5', keys: [[0, -6, 9], [6, 0, 9]] },
    { who: 'h2', keys: [[0, 14, -27], [2, 20, -27], [4, 28, -26], [6, 32, -25]] },
    { who: 'h3', keys: [[0, 12, 26], [6, 18, 25]] },
    { who: 'h6', keys: [[0, 6, 0], [6, 12, -1]] },
    { who: 'h8', keys: [[0, 17, -7], [1.3, 19.5, -8], [3, 22, -8], [6, 26, -7]] },
    { who: 'h7', keys: [[0, 31, -15], [0.8, 32, -14.5], [1.5, 34.5, -13.5], [2.3, 42.5, -14], [3, 46.5, -16], [3.4, 48, -17], [4.5, 47, -15], [6, 46, -13]] },
    { who: 'h9', keys: [[0, 33, 2], [1.5, 34.5, 2.5], [2.6, 38, 2], [3.6, 43.5, 1], [4.1, 46.5, 0.3], [4.6, 47.5, 0], [6, 47, 0]] },
    { who: 'h10', keys: [[0, 22, 10], [2, 29, 9], [3.4, 36, 8], [4.2, 38.5, 7], [6, 39, 6]] },
    { who: 'h11', keys: [[0, 31, 22], [2, 35, 20], [3.4, 41, 15], [4.2, 44.5, 11], [6, 45, 10]] },
    { who: 'a1', keys: [[0, 50.5, 0], [3.6, 50.5, -1], [4.1, 51.2, -2.5], [4.4, 51.5, -2], [6, 51.5, -2]] },
    { who: 'a2', keys: [[0, 36, -20], [1.4, 36.2, -20], [2.4, 40, -19], [3.4, 45, -17.5], [4.2, 47, -15], [6, 47.5, -14]] },
    { who: 'a4', keys: [[0, 36, -7], [1.4, 36.2, -7], [2.4, 41, -6], [3.6, 47, -4], [4.4, 49, -2.8], [6, 49.5, -2.5]] },
    { who: 'a5', keys: [[0, 36, 6], [1.4, 36.2, 6], [2.4, 41, 5], [3.6, 46.5, 4.5], [4.4, 48, 4], [6, 48.5, 3.5]] },
    { who: 'a3', keys: [[0, 36, 19], [1.4, 36.2, 19], [2.4, 40, 16], [3.6, 44.5, 11], [4.4, 45.5, 9.5], [6, 46, 9]] },
    { who: 'a6', keys: [[0, 24, -12], [2, 26, -12], [3.5, 30, -12], [6, 36, -10]] },
    { who: 'a8', keys: [[0, 24, -1], [2, 27, -2], [4, 32, -3], [6, 36, -2]] },
    { who: 'a10', keys: [[0, 24, 9], [2, 26, 8], [4, 30, 6], [6, 34, 5]] },
    { who: 'a7', keys: [[0, 23, 20], [2, 25, 18], [4, 29, 15], [6, 32, 13]] },
    { who: 'a9', keys: [[0, 10, -4], [6, 15, -5]] },
    { who: 'a11', keys: [[0, 10, 6], [6, 14, 5]] },
  ],
  ball: [
    { t: 0, who: 'h8', until: 1.3 },
    { t: 2.3, who: 'h7', until: 3.4 },
    { t: 4.1, who: 'h9', lift: 2.2 },
    { t: 4.4, at: { x: 52.7, y: -1.4 } },
    { t: 4.6, at: { x: 54, y: -1.2 } },
  ],
  options: [
    { from: 'h8', to: 'h7', p: 0.64, t0: 0.4, t1: 1.3 },
    { from: 'h8', to: 'h6', p: 0.95, t0: 0.4, t1: 1.3 },
    { from: 'h8', to: 'h10', p: 0.88, t0: 0.4, t1: 1.3 },
    { from: 'h7', to: 'h10', p: 0.81, t0: 2.5, t1: 3.4 },
    { from: 'h7', to: 'h9', p: 0.58, t0: 2.5, t1: 3.4 },
    { from: 'h7', to: 'h11', p: 0.34, t0: 2.5, t1: 3.4 },
    { from: 'h7', to: 'h2', p: 0.93, t0: 2.5, t1: 3.4 },
  ],
  runs: [
    { who: 'h7', t0: 0.6, t1: 2.4, xt: 0.24 },
    { who: 'h2', t0: 1.0, t1: 3.5, xt: 0.05 },
    { who: 'h10', t0: 1.2, t1: 3.6, xt: 0.08 },
    { who: 'h11', t0: 1.6, t1: 4.2, xt: 0.13 },
    { who: 'h9', t0: 2.4, t1: 4.1, xt: 0.41 },
  ],
}
export const MOVE = makePlay(MOVE_SPEC)

const at = (team: 'h' | 'a', num: number) => MOVE.byNum(team, num)
export const MV = {
  PASSER: at('h', 8),
  RUNNER: at('h', 7),
  SCORER: at('h', 9),
  /** Red's flat back four, bottom of the plot to the top. */
  BACK_FOUR: [at('a', 2), at('a', 4), at('a', 5), at('a', 3)],
}
/** 7's run in behind, as Draw Arrow marks it: from where he is when play's paused to where he gets the ball. */
export const MOVE_ARROW = { from: MOVE.playerPos(MV.RUNNER, 8), to: MOVE.playerPos(MV.RUNNER, 23) }
/** Key frames of the move (tracking frames, 10 per second). */
export const MF = {
  start: 0,
  drawAt: 8, // 0.8s: the line is flat, 7 is about to go
  pass: 13,
  receive: 23,
  crossOptions: 25, // 7's options come up as he carries to the byline
  cross: 34,
  goal: 44,
  clipEnd: 40, // the Moments clip, before it's dragged out
  clipExtended: 56,
  end: 60,
  buildFrom: 2, // Build the clip plays from here
  buildTo: 52, // to just after the ball goes in
}

// ---------------- The grid ----------------

export const SWITCH = makePlay({
  clock0: 23 * 60 + 5,
  teams: TEAMS,
  players: [
    { who: 'h1', keys: [[0, -48, 0]] },
    { who: 'h2', keys: [[0, -10, -26], [1, -8, -26], [5, 0, -25]] },
    { who: 'h4', keys: [[0, -30, -10], [5, -26, -6]] },
    { who: 'h5', keys: [[0, -30, 10], [5, -25, 12]] },
    { who: 'h3', keys: [[0, -14, 26], [2.5, -4, 29], [4, 10, 30], [5, 18, 30]] },
    { who: 'h6', keys: [[0, -16, -2], [5, -10, 2]] },
    { who: 'h8', keys: [[0, -2, -14], [1, -1, -13], [3, 2, -8], [5, 6, -4]] },
    { who: 'h10', keys: [[0, 0, 10], [1.4, 1, 8], [2.4, 2, 9], [5, 10, 14]] },
    { who: 'h7', keys: [[0, 14, -28], [5, 20, -24]] },
    { who: 'h11', keys: [[0, 16, 28], [2, 18, 28], [3.4, 22, 27], [5, 30, 24]] },
    { who: 'h9', keys: [[0, 20, 0], [3, 22, 4], [5, 27, 8]] },
    { who: 'a1', keys: [[0, 49, 0], [5, 49, 3]] },
    { who: 'a2', keys: [[0, 24, -22], [2.4, 24, -20], [5, 26, -12]] },
    { who: 'a4', keys: [[0, 26, -10], [2.4, 26, -8], [5, 27, -1]] },
    { who: 'a5', keys: [[0, 27, 1], [2.4, 27, 3], [5, 28, 9]] },
    { who: 'a3', keys: [[0, 25, 12], [2.4, 25, 14], [3.6, 24, 20], [5, 26, 24]] },
    { who: 'a6', keys: [[0, 10, -24], [2.4, 11, -21], [5, 13, -12]] },
    { who: 'a8', keys: [[0, 12, -12], [2.4, 12, -9], [5, 14, 0]] },
    { who: 'a10', keys: [[0, 13, -2], [2.4, 13, 2], [5, 16, 10]] },
    { who: 'a7', keys: [[0, 11, 9], [2.4, 11, 12], [3.6, 14, 20], [5, 18, 24]] },
    { who: 'a9', keys: [[0, -4, -12], [5, 0, -4]] },
    { who: 'a11', keys: [[0, -6, 0], [5, -2, 8]] },
  ],
  ball: [
    { t: 0, who: 'h2', until: 0.4 },
    { t: 1.0, who: 'h8', until: 1.4 },
    { t: 2.0, who: 'h10', until: 2.4 },
    { t: 3.4, who: 'h11', until: 5.2, lift: 3 },
  ],
})

export const BETWEEN = makePlay({
  clock0: 52 * 60 + 41,
  teams: TEAMS,
  players: [
    { who: 'a1', keys: [[0, 50, 0]] },
    { who: 'a2', keys: [[0, 31, -18], [5, 33, -16]] },
    { who: 'a4', keys: [[0, 32, -6], [2.8, 32, -5], [5, 34, -2]] },
    { who: 'a5', keys: [[0, 32, 6], [2.8, 32, 5], [5, 33, 3]] },
    { who: 'a3', keys: [[0, 31, 18], [5, 32, 15]] },
    { who: 'a6', keys: [[0, 18, -20], [2.4, 17, -16], [5, 20, -12]] },
    { who: 'a8', keys: [[0, 18, -7], [2.2, 15, -9], [3.2, 18, -4], [5, 24, -2]] },
    { who: 'a10', keys: [[0, 18, 6], [2.2, 17, 4], [3.2, 20, 4], [5, 25, 4]] },
    { who: 'a7', keys: [[0, 18, 19], [5, 20, 14]] },
    { who: 'a9', keys: [[0, 4, -5], [5, 8, -6]] },
    { who: 'a11', keys: [[0, 4, 6], [5, 9, 5]] },
    { who: 'h1', keys: [[0, -44, 0]] },
    { who: 'h4', keys: [[0, -10, -10], [5, -7, -10]] },
    { who: 'h5', keys: [[0, -10, 10], [5, -7, 10]] },
    { who: 'h2', keys: [[0, 6, -28], [5, 12, -27]] },
    { who: 'h3', keys: [[0, 6, 28], [5, 12, 27]] },
    { who: 'h6', keys: [[0, 0, 0], [5, 4, -1]] },
    { who: 'h8', keys: [[0, 11, -13], [2.2, 12, -13], [5, 15, -12]] },
    { who: 'h10', keys: [[0, 13, 8], [1.4, 18, 6], [2.6, 24, 2.5], [3.4, 25.5, 1.5], [5, 29, 0]] },
    { who: 'h7', keys: [[0, 26, -27], [5, 28, -25]] },
    { who: 'h11', keys: [[0, 26, 27], [5, 28, 24]] },
    { who: 'h9', keys: [[0, 30, 0], [2.6, 30.5, -1], [5, 31, -6]] },
  ],
  ball: [
    { t: 0, who: 'h6', until: 0.6 },
    { t: 1.4, who: 'h8', until: 2.2 },
    { t: 2.9, who: 'h10', until: 5.2 },
  ],
})

export const CIRCULATE = makePlay({
  clock0: 34 * 60 + 18,
  teams: TEAMS,
  players: [
    { who: 'h1', keys: [[0, -40, 0]] },
    { who: 'h4', keys: [[0, -8, -12], [5, -6, -11]] },
    { who: 'h5', keys: [[0, -8, 12], [5, -6, 11]] },
    { who: 'h6', keys: [[0, 2, 0], [2.5, 4, -2], [5, 3, 1]] },
    { who: 'h8', keys: [[0, 14, -14], [2.5, 15, -12], [5, 16, -13]] },
    { who: 'h10', keys: [[0, 14, 14], [2.5, 15, 12], [5, 17, 13]] },
    { who: 'h2', keys: [[0, 20, -28], [2.5, 22, -27], [5, 24, -28]] },
    { who: 'h3', keys: [[0, 20, 28], [2.5, 22, 27], [5, 25, 27]] },
    { who: 'h7', keys: [[0, 30, -16], [5, 32, -14]] },
    { who: 'h11', keys: [[0, 30, 16], [5, 31, 15]] },
    { who: 'h9', keys: [[0, 34, 0], [5, 35, 2]] },
    { who: 'a1', keys: [[0, 50, 0]] },
    { who: 'a2', keys: [[0, 38, -17], [5, 39, -15]] },
    { who: 'a4', keys: [[0, 40, -6], [5, 40, -5]] },
    { who: 'a5', keys: [[0, 40, 5], [5, 40, 6]] },
    { who: 'a3', keys: [[0, 38, 16], [5, 39, 17]] },
    { who: 'a6', keys: [[0, 28, -12], [5, 29, -10]] },
    { who: 'a8', keys: [[0, 28, -3], [5, 28, -1]] },
    { who: 'a10', keys: [[0, 28, 6], [5, 29, 7]] },
    { who: 'a7', keys: [[0, 27, 16], [5, 28, 15]] },
    { who: 'a9', keys: [[0, 16, -4], [5, 15, -2]] },
    { who: 'a11', keys: [[0, 16, 5], [5, 17, 5]] },
  ],
  ball: [
    { t: 0, who: 'h6', until: 0.3 },
    { t: 0.9, who: 'h8', until: 1.1 },
    { t: 1.6, who: 'h2', until: 1.9 },
    { t: 2.4, who: 'h8', until: 2.6 },
    { t: 3.2, who: 'h6', until: 3.4 },
    { t: 4.0, who: 'h10', until: 4.2 },
    { t: 4.7, who: 'h3', until: 5.2 },
  ],
})
/** The passes CIRCULATE plays, as [from, to, arrives (s)], for the network to count. */
export const CIRCULATE_PASSES: [number, number, number][] = [
  [6, 8, 0.9],
  [8, 2, 1.6],
  [2, 8, 2.4],
  [8, 6, 3.2],
  [6, 10, 4.0],
  [10, 3, 4.7],
]

export const COUNTER = makePlay({
  clock0: 71 * 60 + 33,
  teams: TEAMS,
  players: [
    { who: 'h1', keys: [[0, -48, 0]] },
    { who: 'h4', keys: [[0, -38, -8], [5, -30, -8]] },
    { who: 'h5', keys: [[0, -38, 8], [5, -30, 6]] },
    { who: 'h2', keys: [[0, -28, -24], [5, -12, -24]] },
    { who: 'h3', keys: [[0, -30, 22], [5, -16, 22]] },
    { who: 'h8', keys: [[0, -26, -8], [5, -6, -6]] },
    { who: 'h6', keys: [[0, -21, 4], [1, -11, 2.5], [5, 2, 0]] },
    { who: 'h10', keys: [[0, -4, -12], [1.6, 7, -10], [2.6, 19, -12], [3.6, 26, -10], [5, 30, -8]] },
    { who: 'h7', keys: [[0, -2, -24], [1.2, 8, -23], [2.4, 22, -22], [3.4, 37, -20], [4.0, 43, -17], [5, 45, -14]] },
    { who: 'h9', keys: [[0, 2, 4], [1.4, 12, 4], [2.6, 24, 3], [3.6, 35, 2], [4.6, 44.5, 1], [5, 45, 0.5]] },
    { who: 'h11', keys: [[0, 0, 20], [1.6, 12, 19], [3, 24, 16], [4.6, 37, 11], [5, 39, 10]] },
    { who: 'a1', keys: [[0, 48, 0], [4.6, 49, 0.5], [5, 50, -1]] },
    { who: 'a4', keys: [[0, 6, -6], [2, 14, -6], [3.6, 30, -6], [4.6, 40, -3], [5, 42, -2]] },
    { who: 'a5', keys: [[0, 8, 8], [2, 16, 8], [3.6, 32, 6], [4.6, 41, 4], [5, 43, 3]] },
    { who: 'a2', keys: [[0, 0, -26], [2.4, 12, -24], [3.6, 28, -21], [5, 38, -17]] },
    { who: 'a3', keys: [[0, -6, 26], [3, 16, 22], [5, 30, 16]] },
    { who: 'a6', keys: [[0, -6, -12], [2, 0, -12], [5, 18, -10]] },
    { who: 'a8', keys: [[0, -12, -2], [1, -14, -1], [5, 6, -2]] },
    { who: 'a10', keys: [[0, -14, 12], [5, 2, 10]] },
    { who: 'a7', keys: [[0, -16, 22], [5, -2, 20]] },
    { who: 'a9', keys: [[0, -24, 6], [5, -14, 4]] },
    { who: 'a11', keys: [[0, -22, -6], [5, -12, -4]] },
  ],
  ball: [
    { t: 0, who: 'h6', until: 1.0 },
    { t: 1.6, who: 'h10', until: 2.6 },
    { t: 3.4, who: 'h7', until: 4.0 },
    { t: 4.6, who: 'h9' },
    { t: 4.9, at: { x: 52.7, y: 0.8 } },
    { t: 5.1, at: { x: 54, y: 0.8 } },
  ],
})
/** COUNTER's events, as the Event Map draws them: [kind, start (s), end (s), the runner for a run]. */
export const COUNTER_EVENTS: { kind: 'pass' | 'carry' | 'run'; t0: number; t1: number; who?: number }[] = [
  { kind: 'carry', t0: 0, t1: 1.0 },
  { kind: 'pass', t0: 1.0, t1: 1.6 },
  { kind: 'run', t0: 1.0, t1: 3.4, who: COUNTER.byNum('h', 7) },
  { kind: 'carry', t0: 1.6, t1: 2.6 },
  { kind: 'pass', t0: 2.6, t1: 3.4 },
  { kind: 'run', t0: 2.6, t1: 4.6, who: COUNTER.byNum('h', 9) },
  { kind: 'carry', t0: 3.4, t1: 4.0 },
  { kind: 'pass', t0: 4.0, t1: 4.6 },
  { kind: 'pass', t0: 4.6, t1: 4.9 },
]
