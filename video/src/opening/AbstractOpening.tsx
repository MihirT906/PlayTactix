// Test cuts for the hero's opening text screens, each with an animation that shows what the words say, in Tapp'd's
// colours, without a pitch. The text sits in the centre; the drawings sit above and below it.
//  "Every match has a moment you want to go back to." A clip timeline: the playhead runs past a marked moment, then
//    rewinds to it, and the moment lights up.
//  "The run nobody picked up." Above: a runner breaks away along a curved path; two defenders shift, then stop.
//  "The pass that was on and never played." Below: a passer with the ball and a free team-mate. A passing lane with
//    its chance (82%) lights up, holds, and fades away. The ball never moves.
// Three styles to compare: 1 neon ink (thin, hand-drawn glowing strokes), 2 light trails (long-exposure streaks and
// particles), 4 pulses (ripples and beams).
import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { type Pt, clamp01, hump, lerp, progress, track } from '../anim'
import { CARD_FONT } from '../TitleCard'

export const OPENING_TEST_LEN = 250

const ORANGE = '#fe7f2d'
const CYAN = '#32D7FF'
const WHITE = '#f4f1ea'
const DEF = '#8b98b8' // defenders: a cool grey-blue
const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif'

type Variant = 1 | 2 | 4

// Beats, in frames.
const OUT = [232, 248] as const
const RUN = { from: 96, to: 176 }
const PASS = { from: 146, to: 232 }

// ---------------- Shared geometry ----------------

// The clip timeline, under the first line.
const TL = { x0: 600, x1: 1320, y: 700 }
const MOMENT_X = 1000
/** The playhead: plays forward past the moment, then rewinds to it. */
const playheadX = (f: number) =>
  track(f, [
    [6, TL.x0],
    [40, 1250],
    [46, 1250],
    [64, MOMENT_X],
  ])
const rewinding = (f: number) => f >= 46 && f < 64

// The run, above the text: a curve from bottom-left to top-right.
const RUN_CURVE: [Pt, Pt, Pt, Pt] = [
  { x: 380, y: 390 },
  { x: 700, y: 400 },
  { x: 1000, y: 140 },
  { x: 1540, y: 170 },
]
const DEFENDERS: { at: Pt; t: number }[] = [
  { at: { x: 760, y: 250 }, t: 0.38 },
  { at: { x: 1180, y: 330 }, t: 0.66 },
]
const runT = (f: number) => progress(f, RUN.from + 2, RUN.from + 56)

// The pass, under the text.
const PASSER: Pt = { x: 640, y: 860 }
const MATE: Pt = { x: 1300, y: 800 }
const MARKERS: Pt[] = [
  { x: 760, y: 930 },
  { x: 1120, y: 920 },
  { x: 1080, y: 715 },
]
const lane = (f: number) => progress(f, PASS.from + 10, PASS.from + 26)
const laneFade = (f: number) => progress(f, PASS.from + 60, PASS.from + 82)

const bez = ([p0, p1, p2, p3]: [Pt, Pt, Pt, Pt], t: number): Pt => {
  const u = 1 - t
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  }
}
/** A seeded wobble that changes every other frame ("on twos"), for the hand-drawn boil. */
const boil = (f: number, i: number, amp: number) => {
  const k = Math.floor(f / 2)
  return amp * Math.sin(k * 12.9898 + i * 78.233) * Math.sin(k * 3.1 + i * 1.7)
}
function along(t0: number, t1: number, f: number, amp = 0, n = 50): Pt[] {
  const pts: Pt[] = []
  if (t1 <= t0) return pts
  for (let i = 0; i <= n; i++) {
    const p = bez(RUN_CURVE, t0 + ((t1 - t0) * i) / n)
    pts.push({ x: p.x + boil(f, i, amp), y: p.y + boil(f, i + 40, amp) })
  }
  return pts
}
const poly = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
/** A hand-drawn ring: a circle with a little boil, not quite closed. */
function ring(c: Pt, r: number, f: number, amp: number, from = 0, to = 1): string {
  const pts: Pt[] = []
  const n = 40
  for (let i = 0; i <= n; i++) {
    const a = (from + (to - from) * (i / n)) * Math.PI * 2 - Math.PI / 2
    const rr = r + boil(f, i, amp)
    pts.push({ x: c.x + rr * Math.cos(a), y: c.y + rr * Math.sin(a) })
  }
  return poly(pts)
}

/** Defenders shift towards the runner as he passes them, then stop. */
function defenderPos(d: { at: Pt; t: number }, f: number): Pt {
  const runner = bez(RUN_CURVE, Math.min(runT(f), d.t + 0.1))
  const react = progress(f, RUN.from + 6 + d.t * 40, RUN.from + 20 + d.t * 40)
  return { x: d.at.x + (runner.x - d.at.x) * 0.12 * react, y: d.at.y + (runner.y - d.at.y) * 0.12 * react }
}

// ---------------- Shared pieces ----------------

const Defs = () => (
  <defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={6} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.5" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.7" />
    </radialGradient>
  </defs>
)

/** A player: filled dot (light trails, pulses) or a hand-drawn ring with a dot (neon ink). */
const Player = ({ at, color, v, f, variant, r = 16, i = 0 }: { at: Pt; color: string; v: number; f: number; variant: Variant; r?: number; i?: number }) => {
  if (v <= 0) return null
  if (variant === 1)
    return (
      <g opacity={v}>
        <polyline points={ring(at, r, f + i * 7, 1.4)} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={at.x} cy={at.y} r={4} fill={color} />
      </g>
    )
  return <circle cx={at.x} cy={at.y} r={r * 0.75} fill={color} opacity={v} />
}

const Pill = ({ at, text, color, v }: { at: Pt; text: string; color: string; v: number }) =>
  v > 0 ? (
    <g opacity={v}>
      <rect x={at.x - 46} y={at.y - 20} width={92} height={40} rx={20} fill="#0d1418" stroke={color} strokeWidth={2} />
      <text x={at.x} y={at.y + 9} fontFamily={SANS} fontSize={24} fontWeight={800} fill={color} textAnchor="middle">
        {text}
      </text>
    </g>
  ) : null

// ---------------- Screen 1: the timeline ----------------

const Timeline = ({ f, variant }: { f: number; variant: Variant }) => {
  const v = progress(f, 2, 12) * (1 - progress(f, 84, 94))
  if (v <= 0) return null
  const x = playheadX(f)
  const landed = progress(f, 62, 66)
  const glow = hump(f, 62, 66, 72, 88)
  const ticks = Array.from({ length: 13 }, (_, i) => TL.x0 + (i * (TL.x1 - TL.x0)) / 12)
  return (
    <g opacity={v}>
      {/* the track and its ticks */}
      {variant === 1 ? (
        <polyline points={poly(Array.from({ length: 30 }, (_, i) => ({ x: TL.x0 + (i * (TL.x1 - TL.x0)) / 29, y: TL.y + boil(f, i, 1.2) })))} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.6} />
      ) : (
        <rect x={TL.x0} y={TL.y - 2} width={TL.x1 - TL.x0} height={4} rx={2} fill={WHITE} opacity={0.35} />
      )}
      {ticks.map((t, i) => (
        <rect key={i} x={t - 1} y={TL.y + 12} width={2} height={i % 3 === 0 ? 12 : 6} fill={WHITE} opacity={0.3} />
      ))}
      {/* the moment: an orange marker, which lights up when the playhead comes back to it */}
      <g transform={`translate(${MOMENT_X} ${TL.y})`}>
        <path d="M0 -14 L12 0 L0 14 L-12 0 Z" fill={ORANGE} />
        {variant === 4 &&
          [0, 1, 2].map((k) => {
            const ph = clamp01((f - 62 - k * 6) / 24)
            return ph > 0 && ph < 1 ? <circle key={k} r={14 + 60 * ph} fill="none" stroke={ORANGE} strokeWidth={3} opacity={1 - ph} /> : null
          })}
        {variant !== 4 && glow > 0 && <circle r={26 + 10 * glow} fill="none" stroke={ORANGE} strokeWidth={3} opacity={glow} />}
      </g>
      {/* the rewind: a trail behind the playhead as it runs back */}
      {rewinding(f) && variant === 2 && (
        <rect x={x} y={TL.y - 6} width={Math.max(0, 1250 - x)} height={12} rx={6} fill={CYAN} opacity={0.35} />
      )}
      {rewinding(f) &&
        variant !== 2 &&
        [1, 2].map((k) => (
          <path key={k} d={`M${x + 26 + k * 22} ${TL.y - 12} l-14 12 l14 12`} fill="none" stroke={CYAN} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.9 - k * 0.3} />
        ))}
      {/* the playhead */}
      <g transform={`translate(${x} ${TL.y})`}>
        <rect x={-2} y={-34} width={4} height={68} rx={2} fill={landed > 0 ? ORANGE : WHITE} />
        <path d="M-10 -42 L10 -42 L0 -30 Z" fill={landed > 0 ? ORANGE : WHITE} />
      </g>
    </g>
  )
}

// ---------------- Screen 2: the run ----------------

const Run = ({ f, variant }: { f: number; variant: Variant }) => {
  const v = progress(f, RUN.from - 4, RUN.from + 6)
  if (v <= 0) return null
  const t = runT(f)
  const runner = bez(RUN_CURVE, t)
  const trailFrom = variant === 2 ? Math.max(0, t - 0.45) : 0
  const pts = along(trailFrom, t, f, variant === 1 ? 1.6 : 0)
  const fade = 1 - progress(f, RUN.to + 20, RUN.to + 40) * 0.5 // the run's trail softens once the pass takes over
  const free = hump(f, RUN.from + 50, RUN.from + 58, RUN.to + 30, RUN.to + 50)
  return (
    <g opacity={v * fade}>
      {/* the path he'll take, faint and dashed, ahead of him */}
      <polyline points={poly(along(t, 1, f, 0, 30))} fill="none" stroke={ORANGE} strokeWidth={2} strokeDasharray="6 10" opacity={0.35} />
      {/* his trail */}
      {variant === 2 ? (
        pts.slice(1).map((p, i) => <line key={i} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke={ORANGE} strokeWidth={2 + 10 * (i / pts.length)} opacity={(i / pts.length) ** 1.5} strokeLinecap="round" />)
      ) : (
        <polyline points={poly(pts)} fill="none" stroke={ORANGE} strokeWidth={variant === 1 ? 4 : 5} strokeLinecap="round" />
      )}
      {variant === 1 && <polyline points={poly(pts.map((p) => ({ x: p.x + 10, y: p.y + 8 })))} fill="none" stroke={ORANGE} strokeWidth={2} opacity={0.5} />}
      {variant === 4 &&
        [0, 1, 2, 3].map((k) => {
          const tt = t - k * 0.08
          if (tt <= 0) return null
          const p = bez(RUN_CURVE, tt)
          return <circle key={k} cx={p.x} cy={p.y} r={18 + k * 10} fill="none" stroke={ORANGE} strokeWidth={2} opacity={0.5 - k * 0.12} />
        })}
      {/* the defenders: they shift towards him, then stop */}
      {DEFENDERS.map((d, i) => (
        <Player key={i} at={defenderPos(d, f)} color={DEF} v={1} f={f} variant={variant} i={i + 3} />
      ))}
      <Player at={runner} color={ORANGE} v={1} f={f} variant={variant} r={18} i={1} />
      {/* free: a ring round him once he's clear */}
      {free > 0 && <circle cx={runner.x} cy={runner.y} r={36 + 6 * Math.sin(f * 0.3)} fill="none" stroke={ORANGE} strokeWidth={3} opacity={free} />}
    </g>
  )
}

// ---------------- Screen 2: the pass ----------------

const Pass = ({ f, variant }: { f: number; variant: Variant }) => {
  const v = progress(f, PASS.from - 2, PASS.from + 10)
  if (v <= 0) return null
  const l = lane(f)
  const gone = laneFade(f)
  const end = { x: lerp(PASSER.x, MATE.x, l), y: lerp(PASSER.y, MATE.y, l) }
  const mid = { x: (PASSER.x + MATE.x) / 2, y: (PASSER.y + MATE.y) / 2 - 34 }
  return (
    <g opacity={v}>
      {MARKERS.map((m, i) => (
        <Player key={i} at={m} color={DEF} v={1} f={f} variant={variant} i={i + 6} />
      ))}
      {/* the lane: on, then gone */}
      {l > 0 && gone < 1 && (
        <g opacity={1 - gone}>
          {variant === 1 && <line x1={PASSER.x} y1={PASSER.y} x2={end.x + boil(f, 1, 1.5)} y2={end.y + boil(f, 2, 1.5)} stroke={CYAN} strokeWidth={4} strokeLinecap="round" strokeDasharray={gone > 0 ? `${20 * (1 - gone) + 2} ${8 + 30 * gone}` : undefined} />}
          {variant === 2 &&
            Array.from({ length: 34 }, (_, i) => {
              const tt = ((i / 34 + (f - PASS.from) * 0.02) % 1 + 1) % 1
              if (tt > l) return null
              if (Math.sin(i * 91.7) * 0.5 + 0.5 < gone * 1.1) return null
              return <circle key={i} cx={lerp(PASSER.x, MATE.x, tt)} cy={lerp(PASSER.y, MATE.y, tt)} r={3.5} fill={CYAN} />
            })}
          {variant === 4 && <line x1={PASSER.x} y1={PASSER.y} x2={end.x} y2={end.y} stroke={CYAN} strokeWidth={7 - 4 * gone} strokeLinecap="round" strokeDasharray={gone > 0 ? `${30 * (1 - gone) + 2} ${10 + 40 * gone}` : undefined} />}
          <Pill at={mid} text="82%" color={CYAN} v={progress(f, PASS.from + 20, PASS.from + 26) * (1 - gone)} />
        </g>
      )}
      {variant === 4 && l >= 1 && gone < 1 && (
        <circle cx={MATE.x} cy={MATE.y} r={20 + 30 * clamp01((f - PASS.from - 26) / 20)} fill="none" stroke={CYAN} strokeWidth={3} opacity={(1 - clamp01((f - PASS.from - 26) / 20)) * (1 - gone)} />
      )}
      <Player at={MATE} color={WHITE} v={1} f={f} variant={variant} i={10} />
      <Player at={PASSER} color={WHITE} v={1} f={f} variant={variant} i={11} />
      {/* the ball stays at his feet */}
      <circle cx={PASSER.x + 22} cy={PASSER.y + 10} r={7} fill={WHITE} />
    </g>
  )
}

// ---------------- The text ----------------

const Line = ({ y, lead, accent, v, size = 64 }: { y: number; lead: string; accent: string; v: number; size?: number }) =>
  v > 0 ? (
    <text x={960} y={y} opacity={v} transform={`translate(0 ${(1 - v) * 10})`} fontFamily={CARD_FONT} fontSize={size} fontWeight={700} textAnchor="middle">
      <tspan fill="#f4f1ea">{lead} </tspan>
      <tspan fill={ORANGE}>{accent}</tspan>
    </text>
  ) : null

export const AbstractOpening = ({ variant }: { variant: Variant }) => {
  const f = useCurrentFrame()
  const out = 1 - progress(f, ...OUT)
  const t1 = progress(f, 10, 22) * (1 - progress(f, 82, 92))
  const t2 = progress(f, RUN.from + 4, RUN.from + 16) * out
  const t3 = progress(f, PASS.from + 4, PASS.from + 16) * out
  return (
    <AbsoluteFill style={{ backgroundColor: '#07080a' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Defs />
        <g opacity={out} filter="url(#glow)">
          <Timeline f={f} variant={variant} />
          <Run f={f} variant={variant} />
          <Pass f={f} variant={variant} />
        </g>
        <rect width={1920} height={1080} fill="url(#vignette)" />
        <Line y={560} lead="Every match has a moment" accent="you want to go back to." v={t1} />
        <Line y={530} lead="The run" accent="nobody picked up." v={t2} />
        <Line y={612} lead="The pass that was on" accent="and never played." v={t3} />
      </svg>
    </AbsoluteFill>
  )
}

/** The hero's first screen: "Every match has a moment you want to go back to." over the Pulses timeline rewind.
 * Runs about 96 frames from black to black. */
export const OPENING_MOMENT_LEN = 96
export const OpeningMoment = ({ f }: { f: number }) => {
  const t1 = progress(f, 10, 22) * (1 - progress(f, 82, 92))
  return (
    <AbsoluteFill style={{ backgroundColor: '#07080a' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Defs />
        <g filter="url(#glow)">
          <Timeline f={f} variant={4} />
        </g>
        <rect width={1920} height={1080} fill="url(#vignette)" />
        <Line y={560} lead="Every match has a moment" accent="you want to go back to." v={t1} />
      </svg>
    </AbsoluteFill>
  )
}
