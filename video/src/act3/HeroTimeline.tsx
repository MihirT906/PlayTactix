// The hero's timeline under the plot: a match-clock ruler over a window of frames, the Insights run track (a team's
// off-ball runs, each bar as tall as its xThreat), and the Clip rows the user builds.
import type { MatchData, Side } from '../match/match'
import { C, SANS } from './Pitch'

const MUTED = '#7f97a6'
const TEXT = '#c7d3db'

export const TRACK = { x0: 280, x1: 1880 }
/** The frames the timeline spans. */
export type Span = { start: number; end: number }
/** Screen x of a tracking frame on the timeline. */
export const tx = (span: Span, df: number) => TRACK.x0 + ((df - span.start) / (span.end - span.start)) * (TRACK.x1 - TRACK.x0)

const ROW = { ruler: 34, insightsHead: 26, runs: 70, clipHead: 26, clip: 30 }
/** Row positions, with the Insights section opened `ins` (0..1) of the way. */
const layout = (ins: number, rows: number) => {
  const insH = (ROW.insightsHead + ROW.runs) * ins
  const clipHead = ROW.ruler + insH
  return { insightsHead: ROW.ruler, runs: ROW.ruler + ROW.insightsHead, clipHead, clip: clipHead + ROW.clipHead, height: clipHead + ROW.clipHead + rows * ROW.clip + 12 }
}
/** The timeline's top on screen, with the Insights section opened `ins` of the way. */
export const timelineTop = (ins: number, rows: readonly string[]) => 1080 - layout(ins, rows.length).height
/** A point on a clip bar at a frame, for the cursor (a bar's trim handle, say). */
export const barPoint = (span: Span, ins: number, rows: readonly string[], row: string, df: number): [number, number] => {
  const L = layout(ins, rows.length)
  return [tx(span, df), timelineTop(ins, rows) + L.clip + rows.indexOf(row) * ROW.clip + ROW.clip / 2]
}

const BAR = { moment: '#3d8bfd', overlay: '#2bb5a8', annotation: C.accent }
const DRAW_ROWS = ['Player Focus', 'Link Players', 'Draw Arrow']
const rowKind = (r: string) => (r === 'Moments' ? 'moment' : DRAW_ROWS.includes(r) ? 'annotation' : 'overlay')

export type Bar = { row: string; from: number; to: number; show: number; label?: string }

const PLAY = { x: 44, y: 17 }
export const playButton = (top: number): [number, number] => [PLAY.x, top + PLAY.y]
/** A point on the ruler at a frame, for the cursor to click. */
export const rulerAt = (span: Span, top: number, df: number): [number, number] => [tx(span, df), top + 20]

export const HeroTimeline = ({
  m,
  span,
  rows,
  runsTeam,
  show = 1,
  df,
  bars,
  playing,
  insights,
}: {
  m: MatchData
  span: Span
  rows: readonly string[]
  runsTeam: Side
  show?: number
  df: number
  bars: Bar[]
  playing: boolean
  insights: number
}) => {
  if (show <= 0) return null
  const Y = layout(insights, rows.length)
  const top = 1080 - Y.height * show
  const X = (f: number) => tx(span, f)
  const label = (y: number, text: string, head = false) => (
    <text x={28} y={y} fontFamily={SANS} fontSize={head ? 15 : 19} fontWeight={head ? 700 : 500} fill={head ? MUTED : TEXT} letterSpacing={head ? 2 : 0}>
      {text}
    </text>
  )
  // Whole seconds of match clock across the span.
  const seconds: number[] = []
  const c0 = Math.ceil(m.clockAt(span.start))
  for (let s = c0; m.frameAt(0, s) <= span.end; s++) seconds.push(m.frameAt(0, s))

  const runs = m.runs.filter((r) => m.players[r.player]?.team === runsTeam && r.end >= span.start && r.start <= span.end)
  const xtMax = Math.max(0.05, ...runs.map((r) => r.xt))
  const base = Y.runs + ROW.runs - 6
  const tall = ROW.runs - 14
  // Tallest last, so it sits on top where bars overlap.
  const sorted = [...runs].sort((a, b) => a.xt - b.xt)

  return (
    <g transform={`translate(0 ${top})`}>
      <rect width={1920} height={1080} fill="#15222b" />
      <rect width={1920} height={2} fill="#2c4352" />

      {/* ruler, in match clock */}
      {seconds.map((f) => {
        const whole = Math.round(m.clockAt(f)) % 2 === 0
        return (
          <g key={f}>
            <rect x={X(f) - 1} y={whole ? 22 : 26} width={2} height={whole ? 10 : 6} fill={MUTED} opacity={0.7} />
            {whole && (
              <text x={X(f)} y={17} fontFamily={SANS} fontSize={13} fill={MUTED} textAnchor="middle">
                {m.fmtClock(f)}
              </text>
            )}
          </g>
        )
      })}

      {/* play / pause */}
      <circle cx={PLAY.x} cy={PLAY.y} r={14} fill={playing ? C.accent : '#2a4152'} />
      {playing ? (
        <path d={`M${PLAY.x - 4} ${PLAY.y - 6} v12 M${PLAY.x + 4} ${PLAY.y - 6} v12`} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      ) : (
        <path d={`M${PLAY.x - 4} ${PLAY.y - 7} L${PLAY.x + 7} ${PLAY.y} L${PLAY.x - 4} ${PLAY.y + 7} Z`} fill="#fff" />
      )}

      <g opacity={insights}>
        {label(Y.insightsHead + 18, 'INSIGHTS', true)}
        {label(Y.runs + 30, `Runs · ${m.teams[runsTeam].acronym}`)}
        <text x={28} y={Y.runs + 52} fontFamily={SANS} fontSize={14} fill={MUTED}>
          bar height: xThreat
        </text>
        <rect x={TRACK.x0} y={Y.runs + 4} width={TRACK.x1 - TRACK.x0} height={ROW.runs - 8} rx={6} fill="#1b2b36" />
        {sorted.map((r, i) => {
          const h = Math.max(4, (r.xt / xtMax) * tall)
          const x0 = X(Math.max(r.start, span.start))
          const x1 = X(Math.min(r.end, span.end))
          return (
            <g key={i}>
              <rect x={x0} y={base - h} width={Math.max(3, x1 - x0)} height={h} rx={3} fill={C.accent} fillOpacity={0.35 + 0.6 * (r.xt / xtMax)} stroke="#15222b" strokeWidth={1.5} />
              <text x={(x0 + x1) / 2} y={base - h - 5} fontFamily={SANS} fontSize={13} fontWeight={700} fill={TEXT} textAnchor="middle">
                {r.xt.toFixed(2)}
              </text>
            </g>
          )
        })}
      </g>

      {label(Y.clipHead + 18, 'CLIP', true)}
      {rows.map((r, i) => (
        <g key={r}>
          {label(Y.clip + i * ROW.clip + 21, r)}
          <rect x={TRACK.x0} y={Y.clip + i * ROW.clip + 4} width={TRACK.x1 - TRACK.x0} height={ROW.clip - 8} rx={4} fill="#1b2b36" opacity={0.7} />
        </g>
      ))}
      {bars.map((b) => {
        if (b.show <= 0) return null
        const i = rows.indexOf(b.row)
        const y = Y.clip + i * ROW.clip + 5 - (1 - b.show) * 18
        const x0 = X(b.from)
        const x1 = X(b.to)
        return (
          <g key={b.row} opacity={b.show}>
            <rect x={x0} y={y} width={x1 - x0} height={ROW.clip - 10} rx={5} fill={BAR[rowKind(b.row)]} />
            <rect x={x0 + 5} y={y + 3} width={3} height={ROW.clip - 16} rx={1.5} fill="#fff" opacity={0.55} />
            <rect x={x1 - 8} y={y + 3} width={3} height={ROW.clip - 16} rx={1.5} fill="#fff" opacity={0.55} />
            {b.label && (
              <text x={x0 + 12} y={y + 15} fontFamily={SANS} fontSize={13} fontWeight={700} fill="#fff">
                {b.label}
              </text>
            )}
          </g>
        )
      })}

      {/* playhead */}
      <rect x={X(df) - 1.5} y={10} width={3} height={1080} fill={C.accent} />
      <path d={`M${X(df) - 8} 4 L${X(df) + 8} 4 L${X(df)} 14 Z`} fill={C.accent} />
    </g>
  )
}
