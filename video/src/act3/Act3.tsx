// Act 3: The payoff. Opens on black after Act 2. Each feature gets a title card, then is shown:
//  Find the moment: in the app, on a real match (../match/games.ts): Moments, the real `36:44 · 9s · Led to goal`
//    card (Victory's counter), Back.
//  Add tactical overlays: four overlays at once in a grid, each on its own made-up play (./OverlayGrid.tsx).
//  Draw on it: in the app, on a made-up move (../match/plays.ts) against a flat back four. Link Players joins the
//    back four; Draw Arrow marks 7's run in behind it; play on, and 7 runs onto the arrow.
//  Read the numbers: a real match, Wellington at Western Sydney (58:39). Pass Probability on Payne's options (the
//    pullback 98%, the near-post cross 26%, the far post 45% and 44%), then Insights: Nagasawa's near-post run has
//    the most threat.
//  Build the clip: back on the made-up move, Insights open. Drag the clip's end out past the goal, then play it at
//    2x: the pass to 7's run, the cross with Pass Probability on 7's options, and 9's finish.
// Then a straight cut to the split-screen payoff (./Payoff.tsx).
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion'
import { type Key, lerp, linear, progress, track } from '../anim'
import { AppBar } from '../match/Broadcast'
import { VF, VIC, WEL, WF } from '../match/games'
import type { MatchData } from '../match/match'
import { MF, MOVE, MOVE_ARROW, MV } from '../match/plays'
import { CARD_LEN, type Card, TitleCard } from '../TitleCard'
import { type Arrow, type HeroLayers, HeroPitch, type Link } from './HeroPitch'
import { type Bar, HeroTimeline, type Span, barPoint, playButton, rulerAt, timelineTop } from './HeroTimeline'
import { A, BAR_BOTTOM, PANEL_W, RAIL_W } from './layout'
import { GRID_LEN, OverlayGrid } from './OverlayGrid'
import { Payoff, PAYOFF_LEN } from './Payoff'
import { C, type Rect, type View } from './Pitch'
import { BACK_BUTTON, MomentsPanel, OverlaysPanel, Rail, momentCard, overlayRow, railButton } from './Sidebar'
import { Cursor } from './Ui'

type XY = [number, number]

// ---------------- The three projects ----------------
// Victory (real) for Find the moment, the made-up move for Draw on it and Build the clip, Wellington (real) for Read
// the numbers.

type Project = 'vic' | 'grid' | 'move' | 'wel'
const MROWS = ['Moments', 'Link Players', 'Draw Arrow', 'Pass Probability'] as const
const WROWS = ['Moments', 'Pass Probability'] as const
const MSPAN: Span = { start: MF.start, end: MF.end + 2 }
const WMOMENT = WEL.moments[0]
const WSPAN: Span = { start: WMOMENT.start, end: WMOMENT.stop }
const PICK = VIC.moments.findIndex((m) => m.time === '36:44')
const matchName = (m: MatchData) => `${m.teams.h.name} v ${m.teams.a.name}`

// ---------------- Layouts ----------------

const SCREEN_RECT: Rect = { x: 0, y: 0, w: 1920, h: 1080 }
const MT0 = timelineTop(0, MROWS) // the move's timeline, Clip rows only
const MT1 = timelineTop(1, MROWS) // with Insights open

/** The pitch (with its margin) fitted into a box. */
const fitView = (left: number, top: number, right: number, bottom: number): View => {
  const pad = 12
  return { cx: (left + right) / 2, cy: (top + bottom) / 2, k: Math.min((right - left - 2 * pad) / 116, (bottom - top - 2 * pad) / 76) }
}
const onPitch = (view: View, p: { x: number; y: number }): XY => [view.cx + view.k * p.x, view.cy - view.k * p.y]
// The plot beside the rail, over the move's Clip timeline: where the cursor clicks players and draws.
const RAIL_VIEW = fitView(RAIL_W, BAR_BOTTOM, 1920, MT0)

// The drawings, in pitch metres where they were made: the back four's line, and 7's run in behind it.
const ARROW_FROM = MOVE_ARROW.from
const ARROW_TO = MOVE_ARROW.to
const BUILD_FROM = MF.buildFrom
const PLAY_END = MF.buildTo
const BUILD_SPEED = 2

// ---------------- The script ----------------
// The cursor's moves and clicks, in order. Each step advances the clock; the app's state is keyed off the frames
// recorded here (M), so retiming a step moves everything after it.

const CURSOR: [number, XY][] = []
const CLICKS: number[] = []
const HELD: [number, number][] = [] // mouse held down (a drag)
const M: Record<string, number> = {}
const CARDS: Card[] = []
let t = 0
let pos: XY = [1100, 640]

const key = () => {
  const last = CURSOR[CURSOR.length - 1]
  if (last && last[0] === t) last[1] = pos
  else CURSOR.push([t, pos])
}
const wait = (d: number) => {
  t += d
}
const mark = (name: string) => {
  M[name] = t
}
const jump = (p: XY) => {
  pos = p
  key()
}
const move = (p: XY, d: number) => {
  key()
  t += d
  pos = p
  key()
}
const click = (name: string) => {
  key()
  CLICKS.push(t)
  M[name] = t
  t += 6
}
/** Press where the cursor is, drag to `to` over d frames, release. */
const drag = (name: string, to: XY, d: number) => {
  key()
  M[`${name}Down`] = t
  t += 3
  key()
  t += d
  pos = to
  key()
  M[`${name}Up`] = t
  HELD.push([M[`${name}Down`], t])
  t += 3
}
/** Play from frame `from` to `to` at `speed`x real speed: click play, and it pauses on the frame. */
const playTo = (name: string, from: number, to: number, speed = 1) => {
  click(name)
  M[`${name}From`] = from
  M[`${name}To`] = to
  const frames = Math.round(((to - from) * 30) / 10 / speed)
  t += frames - 6
  M[`${name}End`] = M[name] + 2 + frames
}
/** A title card. The first one starts on black (Act 2 ends on black). */
const card = (lead: string, accent: string, name: string) => {
  const fromBlack = CARDS.length === 0
  const at = fromBlack ? t - 10 : t
  CARDS.push({ at, lead, accent, fromBlack })
  M[name] = at
  t = at + CARD_LEN
  M[`${name}Reveal`] = t
}

// Find the moment: three clicks
card('No more scrubbing.', 'Find the moment.', 'c0')
jump([1100, 640])
wait(8)
move(railButton('Moments'), 9)
click('moments')
wait(8)
move(momentCard(PICK), 10)
wait(3)
click('pick')
wait(16)
move(BACK_BUTTON, 9)
click('back0')
wait(6)

// Add tactical overlays: the grid of four
card('Add tactical', 'overlays.', 'c1')
mark('grid')
wait(GRID_LEN)

// Draw on it: on the made-up move, Link Players along the flat back four and an arrow for 7's run, then play on
card('Draw', 'on it.', 'c2')
jump([1200, 600])
wait(4)
move(railButton('Link Players'), 9)
click('linkTool')
wait(3)
const backAt = (n: number): XY => onPitch(RAIL_VIEW, MOVE.playerPos(MV.BACK_FOUR[n], MF.drawAt))
move(backAt(0), 9)
click('l1a')
move(backAt(1), 6)
click('l1b')
click('l2a')
move(backAt(2), 6)
click('l2b')
click('l3a')
move(backAt(3), 6)
click('l3b')
wait(6)
move(railButton('Draw Arrow'), 9)
click('arrowTool')
wait(3)
move(onPitch(RAIL_VIEW, ARROW_FROM), 9)
drag('arrow', onPitch(RAIL_VIEW, ARROW_TO), 16)
wait(8)
move(playButton(MT0), 10)
playTo('play2', MF.drawAt, MF.receive)
click('pause2')
wait(12)

// Read the numbers: Wellington at Western Sydney, Payne's options
card('Read the', 'numbers.', 'c3')
jump([1150, 600])
wait(6)
move(railButton('Overlays'), 9)
click('overlays2')
wait(5)
move(overlayRow('Pass Probability'), 8)
click('passProb')
wait(34)
move(BACK_BUTTON, 8)
click('back2')
wait(3)
move(railButton('Insights'), 8)
click('insights')
wait(40)

// Build the clip: back on the move, Insights open. Drag the end out past the goal, then play it at 2x.
card('Build the', 'clip.', 'c4')
jump([1200, 640])
wait(8)
move(barPoint(MSPAN, 1, MROWS, 'Moments', MF.clipEnd - 1), 11)
drag('trim', barPoint(MSPAN, 1, MROWS, 'Moments', MF.clipExtended - 1), 12)
wait(6)
move(rulerAt(MSPAN, MT1, BUILD_FROM), 10)
click('seek2')
wait(3)
move(playButton(MT1), 10)
playTo('play3', BUILD_FROM, PLAY_END, BUILD_SPEED)
wait(10)

// Straight to the payoff: show your squad, show your mates.
mark('payoff')
wait(PAYOFF_LEN)

export const ACT3_DURATION = t

// ---------------- Timing derived from the script ----------------

const SWITCH = [M.pick + 2, M.pick + 10] as const // the live match gives way to the picked moment
const TO_INSIGHTS = [M.insights + 2, M.insights + 18] as const

/** A stretch of play, from a play click to the frame it pauses on. */
const played = (f: number, name: string) => track(f, [[M[name] + 2, M[`${name}From`]], [M[`${name}End`], M[`${name}To`]]], linear)

/** What's on screen at frame f. Each switch happens while a title card has the screen black. */
function projectAt(f: number): Project {
  const black = (name: string) => M[name] + 20
  if (f < black('c1')) return 'vic'
  if (f < black('c2')) return 'grid'
  if (f < black('c3')) return 'move'
  if (f < black('c4')) return 'wel'
  return 'move'
}
const building = (f: number) => f >= M.c4 + 20

/** The tracking frame on the plot at frame f. */
function dfAt(f: number) {
  const p = projectAt(f)
  if (p === 'wel') return WF.options
  if (p === 'vic') return f < SWITCH[1] ? 21950 + Math.max(0, f - M.c0Reveal) / 3 : VF.clipStart // live, then the moment
  if (!building(f)) return f < M.play2 ? MF.drawAt : played(f, 'play2')
  if (f < M.seek2) return MF.receive
  if (f < M.play3) return BUILD_FROM
  return played(f, 'play3')
}

/** A panel opened by one click and closed by another. */
const panelOpen = (f: number, open: number, close: number) => progress(f, open + 2, open + 14) * (1 - progress(f, close + 2, close + 14))

const cursorAt = (f: number): XY => [track(f, CURSOR.map(([k, v]) => [k, v[0]] as Key)), track(f, CURSOR.map(([k, v]) => [k, v[1]] as Key))]

const PLAYS = ['play2', 'play3']

/** The drawings on the move as they stand at frame f. */
function drawingsAt(f: number): { links: Link[]; arrows: Arrow[] } {
  const [b0, b1, b2, b3] = MV.BACK_FOUR
  const links: Link[] = [
    { a: b0, b: b1, o: progress(f, M.l1b, M.l1b + 5) },
    { a: b1, b: b2, o: progress(f, M.l2b, M.l2b + 5) },
    { a: b2, b: b3, o: progress(f, M.l3b, M.l3b + 5) },
  ]
  const arrowT = progress(f, M.arrowDown + 3, M.arrowUp, linear)
  const arrows: Arrow[] = [{ from: ARROW_FROM, to: ARROW_TO, o: f >= M.arrowDown ? 1 : 0, t: arrowT }]
  return { links, arrows }
}

/** Pass Probability on 7's options as he carries to the byline, in Build the clip. */
const crossOptions = (df: number) => progress(df, MF.crossOptions, MF.crossOptions + 2) * (1 - progress(df, MF.cross, MF.cross + 2))

/** The app at frame f of Act 3. `cursor` drives hover highlights. The payoff draws it inside the laptop. */
export const AppScreen = ({ f, cursor = null }: { f: number; cursor?: XY | null }) => {
  const project = projectAt(f)
  const wel = project === 'wel'
  const m: MatchData = project === 'vic' ? VIC : wel ? WEL : MOVE
  const df = dfAt(f)
  const moments = panelOpen(f, M.moments, M.back0)
  const overlays = panelOpen(f, M.overlays2, M.back2)
  const column = lerp(RAIL_W, PANEL_W, Math.max(moments, overlays))

  const showTimeline = project === 'vic' ? 0 : 1
  const insights = wel ? progress(f, ...TO_INSIGHTS) : building(f) ? 1 : 0
  const rows = wel ? WROWS : MROWS
  const top = lerp(1080, timelineTop(insights, rows), showTimeline)
  const view = fitView(column, BAR_BOTTOM, 1920, top)

  let bars: Bar[] = []
  let layers: HeroLayers = {}
  let links: Link[] = []
  let arrows: Arrow[] = []
  if (wel) {
    bars = [
      { row: 'Moments', from: WSPAN.start, to: WSPAN.end, show: 1, label: `${WMOMENT.time} · ${WMOMENT.outcome} · ${WMOMENT.team} ${WMOMENT.attack}` },
      { row: 'Pass Probability', from: WF.options, to: WSPAN.end, show: progress(f, M.passProb, M.passProb + 6) },
    ]
    layers = { passProb: progress(f, M.passProb, M.passProb + 6), passDraw: progress(f, M.passProb + 4, M.passProb + 26, linear) }
  } else if (project === 'move') {
    const clipEnd = building(f) ? lerp(MF.clipEnd, MF.clipExtended, progress(f, M.trimDown + 3, M.trimUp, linear)) : MF.clipEnd
    const bar = (row: string, at: number, from: number, to = clipEnd, label?: string): Bar => ({ row, from, to, show: progress(f, at, at + 6), label })
    bars = [
      bar('Moments', 0, MF.start, clipEnd, '61:12 · Goal · HAR Finish v Low Block'),
      bar('Link Players', M.l1b, MF.drawAt),
      bar('Draw Arrow', M.arrowUp, MF.drawAt),
      ...(building(f) ? [bar('Pass Probability', 0, MF.crossOptions, MF.cross + 2)] : []),
    ]
    const cross = building(f) ? crossOptions(df) : 0
    layers = { passProb: cross, passDraw: progress(df, MF.crossOptions, MF.crossOptions + 4, linear) }
    ;({ links, arrows } = drawingsAt(f))
  }

  const playing = PLAYS.some((p) => f >= M[p] + 2 && f < M[`${p}End`])
  const lit = (on: number, off: number) => progress(f, on, on + 3) * (1 - progress(f, off, off + 3))

  return (
    <g>
      <rect width={1920} height={1080} fill={C.frame} />
      <g opacity={f < SWITCH[0] || f >= SWITCH[1] ? 1 : progress(f, ...SWITCH)}>
        <HeroPitch id="main" m={m} view={view} clip={SCREEN_RECT} df={df} layers={layers} links={links} arrows={arrows} />
      </g>

      {showTimeline > 0 && (
        <HeroTimeline m={m} span={wel ? WSPAN : MSPAN} rows={rows} runsTeam={wel ? 'a' : 'h'} show={showTimeline} df={df} bars={bars} playing={playing} insights={insights} />
      )}

      <Rail
        bottom={top}
        cursor={cursor}
        active={{ 'Link Players': lit(M.linkTool, M.arrowTool), 'Draw Arrow': lit(M.arrowTool, M.play2), Insights: lit(M.insights, M.c4) }}
      />
      <MomentsPanel m={VIC} pick={PICK} x={lerp(-PANEL_W, 0, moments)} bottom={top} cursor={cursor} picked={progress(f, M.pick, M.pick + 5)} />
      <OverlaysPanel x={lerp(-PANEL_W, 0, overlays)} bottom={top} cursor={cursor} on={{ 'Pass Probability': progress(f, M.passProb, M.passProb + 5) }} />

      <g transform={`translate(${A.x} ${A.y}) scale(${A.s})`}>
        <AppBar show={1} match={matchName(m)} />
      </g>
    </g>
  )
}

export const Act3 = () => {
  const f = useCurrentFrame()
  const cursor = cursorAt(f)
  const down = CLICKS.some((c) => f >= c && f < c + 4) || HELD.some(([a, b]) => f >= a && f < b)

  if (f >= M.payoff) {
    // In its own Sequence, so the payoff counts frames from its own start.
    return (
      <Sequence from={M.payoff}>
        <Payoff k={f - M.payoff} app={<AppScreen f={M.payoff - 1} />} />
      </Sequence>
    )
  }
  const grid = projectAt(f) === 'grid'
  return (
    <AbsoluteFill style={{ backgroundColor: C.frame }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {grid ? (
          <OverlayGrid k={f - M.c1Reveal + 8} />
        ) : (
          <>
            <AppScreen f={f} cursor={cursor} />
            <Cursor x={cursor[0]} y={cursor[1]} opacity={1} down={down} clicks={CLICKS.map((c) => (f - c) / 10)} />
          </>
        )}
      </svg>
      {CARDS.map((c) => (
        <TitleCard key={c.at} f={f} card={c} />
      ))}
    </AbsoluteFill>
  )
}

