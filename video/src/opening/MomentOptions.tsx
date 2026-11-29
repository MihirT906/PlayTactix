// Test cuts for the hero's first screen, "Every match has a moment you want to go back to.", three ways to show going
// back to a moment. Each uses the real Victory move (../match/games.ts) as glowing dots on black, in the Pulses
// opening's style, with the line centred under the animation:
//  1 Rewind: the play runs forward with light trails, freezes, then rewinds like tape and lands on the moment.
//  2 Memory: snapshot frames of the match float in the dark; one drifts forward, brightens, and replays.
//  3 Stopwatch: a dial wraps the play; its hand sweeps forward with the play, then spins back as it rewinds.
import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { type Pt, clamp01, hump, lerp, linear, progress } from '../anim'
import { V, VF, VIC } from '../match/games'
import { CARD_FONT } from '../TitleCard'

export const MOMENT_OPTION_LEN = 130

const ORANGE = '#fe7f2d'
const CYAN = '#32D7FF'
const HOME = '#7c8cff' // Victory, lifted so navy glows on black
const AWAY = '#e9e4f2'

// The forward play and the moment it rewinds to.
const FWD = [22068, 22142] as const // 36:46.8 → 36:54.2: the carry, the pass, Arzani's run
const MOMENT = VF.pass // 36:50.2, Fornaroli's pass
// The middle of the action (where the ball is over the forward play), so each option centres on it.
const ACT = (() => {
  let x = 0
  let y = 0
  let n = 0
  for (let f = FWD[0]; f <= FWD[1]; f += 4) {
    const b = VIC.ballPos(f)
    x += b.x
    y += b.y
    n++
  }
  return { x: x / n, y: y / n }
})()

const Defs = () => (
  <defs>
    <filter id="mGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={5} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="mSoft">
      <feGaussianBlur stdDeviation={3} />
    </filter>
    <radialGradient id="mVignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.5" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.75" />
    </radialGradient>
  </defs>
)

/** The players and ball at frame df, drawn into a box: dots with optional trails behind them. */
const Play = ({ df, c, k, trail = 0, trailFrom, opacity = 1, scale = 1 }: { df: number; c: Pt; k: number; trail?: number; trailFrom?: number; opacity?: number; scale?: number }) => {
  const P = (p: Pt) => ({ x: c.x + (p.x - ACT.x) * k, y: c.y - (p.y - ACT.y) * k })
  const from = trailFrom ?? df - trail
  const steps = 16
  return (
    <g opacity={opacity}>
      {(trail > 0 || trailFrom !== undefined) &&
        VIC.players.map((pl, i) => {
          const pts: string[] = []
          for (let s = 0; s <= steps; s++) {
            const p = P(VIC.playerPos(i, from + ((df - from) * s) / steps))
            pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          }
          const key = i === V.ARZANI || i === V.FORNAROLI
          return <polyline key={i} points={pts.join(' ')} fill="none" stroke={key ? ORANGE : pl.team === 'h' ? HOME : AWAY} strokeWidth={key ? 3 : 1.5} opacity={key ? 0.85 : 0.3} strokeLinecap="round" />
        })}
      {VIC.players.map((pl, i) => {
        const p = P(VIC.playerPos(i, df))
        const key = i === V.ARZANI || i === V.FORNAROLI
        return <circle key={i} cx={p.x} cy={p.y} r={(key ? 7 : 5.5) * scale} fill={key ? ORANGE : pl.team === 'h' ? HOME : AWAY} />
      })}
      {(() => {
        const b = P(VIC.ballPos(df))
        return <circle cx={b.x} cy={b.y} r={4 * scale} fill="#fff" />
      })()}
    </g>
  )
}

const Text = ({ f }: { f: number }) => {
  const v = progress(f, 14, 26) * (1 - progress(f, 116, 126))
  if (v <= 0) return null
  return (
    <text x={960} y={760} opacity={v} transform={`translate(0 ${(1 - v) * 10})`} fontFamily={CARD_FONT} fontSize={72} fontWeight={700} textAnchor="middle">
      <tspan fill="#f4f1ea">Every match has a moment </tspan>
      <tspan fill={ORANGE}>you want to go back to.</tspan>
    </text>
  )
}

const BOX = { c: { x: 960, y: 370 }, k: 11 }

// ---------------- 1. Rewind ----------------

const Rewind = ({ f }: { f: number }) => {
  // Forward with trails, a freeze, then a fast rewind with tape streaks, landing on the moment.
  const fwd = progress(f, 8, 52, linear)
  const rew = progress(f, 60, 82)
  const df = f < 60 ? lerp(FWD[0], FWD[1], fwd) : lerp(FWD[1], MOMENT, rew)
  const trailFrom = f < 60 ? FWD[0] : lerp(FWD[0], MOMENT - 6, rew)
  const rewinding = f >= 58 && f < 84
  const land = hump(f, 82, 86, 96, 112)
  const glitch = f >= 56 && f < 60 ? (f % 2 ? 6 : -6) : 0
  const ball = VIC.ballPos(df)
  const bp = { x: BOX.c.x + (ball.x - ACT.x) * BOX.k, y: BOX.c.y - (ball.y - ACT.y) * BOX.k }
  return (
    <g>
      <g filter="url(#mGlow)" transform={`translate(${glitch} 0)`}>
        <Play df={df} c={BOX.c} k={BOX.k} trailFrom={trailFrom} opacity={progress(f, 0, 8)} />
      </g>
      {rewinding && (
        <g opacity={0.7}>
          {Array.from({ length: 7 }, (_, i) => {
            const y = 160 + ((i * 97 + f * 23) % 460)
            return <rect key={i} x={0} y={y} width={1920} height={2 + (i % 3)} fill="#fff" opacity={0.08 + 0.05 * (i % 2)} />
          })}
          <g transform="translate(960 120)" filter="url(#mGlow)">
            {[0, 1].map((k) => (
              <path key={k} d={`M${-6 + k * 34} -20 L${-30 + k * 34} 0 L${-6 + k * 34} 20 Z`} fill={CYAN} />
            ))}
          </g>
        </g>
      )}
      {land > 0 && (
        <g filter="url(#mGlow)">
          {[0, 1].map((k) => {
            const ph = clamp01((f - 82 - k * 8) / 26)
            return ph > 0 && ph < 1 ? <circle key={k} cx={bp.x} cy={bp.y} r={14 + 70 * ph} fill="none" stroke={ORANGE} strokeWidth={3} opacity={1 - ph} /> : null
          })}
          <circle cx={bp.x} cy={bp.y} r={16} fill="none" stroke={ORANGE} strokeWidth={3} opacity={land} />
        </g>
      )}
    </g>
  )
}

// ---------------- 2. Memory ----------------

const SNAPS = [
  { df: 21960, x: 420, y: 240, s: 0.5, d: 0.2 },
  { df: 22000, x: 1520, y: 230, s: 0.45, d: 0.3 },
  { df: 22160, x: 1460, y: 520, s: 0.55, d: 0.15 },
  { df: 22132, x: 470, y: 540, s: 0.42, d: 0.35 },
]

const Snapshot = ({ df, cx, cy, s, o, live = 0, f }: { df: number; cx: number; cy: number; s: number; o: number; live?: number; f: number }) => {
  const w = 640 * s
  const h = 400 * s
  return (
    <g opacity={o}>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={14 * s} fill="#0d1218" stroke={live > 0 ? ORANGE : '#3a4250'} strokeWidth={live > 0 ? 3 : 2} />
      <clipPath id={`snap-${Math.round(cx)}-${Math.round(cy)}`}>
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={14 * s} />
      </clipPath>
      <g clipPath={`url(#snap-${Math.round(cx)}-${Math.round(cy)})`} filter={live > 0.5 ? 'url(#mGlow)' : undefined}>
        <Play df={df} c={{ x: cx, y: cy }} k={9 * s} trail={live > 0 ? 18 : 0} scale={Math.max(0.6, s)} />
      </g>
      {live > 0 && <rect x={cx - w / 2 - 8} y={cy - h / 2 - 8} width={w + 16} height={h + 16} rx={18 * s} fill="none" stroke={ORANGE} strokeWidth={2} opacity={0.4 * (0.5 + 0.5 * Math.sin(f * 0.3))} />}
    </g>
  )
}

const Memory = ({ f }: { f: number }) => {
  // The others drift slowly and stay faint; the moment comes forward, brightens, and replays.
  const come = progress(f, 20, 60)
  const replay = progress(f, 56, 112, linear)
  const df = lerp(MOMENT - 25, MOMENT + 30, replay)
  return (
    <g>
      {SNAPS.map((sn, i) => (
        <g key={i} filter="url(#mSoft)">
          <Snapshot df={sn.df} cx={sn.x + Math.sin(f * 0.02 + i) * 20} cy={sn.y + Math.cos(f * 0.025 + i) * 12} s={sn.s} o={(0.25 + 0.15 * Math.sin(f * 0.05 + i)) * progress(f, 0, 14) * (1 - 0.5 * come)} f={f} />
        </g>
      ))}
      <Snapshot df={f < 56 ? MOMENT - 25 : df} cx={lerp(960, 960, come)} cy={lerp(300, 360, come)} s={lerp(0.35, 1.05, come)} o={progress(f, 4, 18) * lerp(0.35, 1, come)} live={progress(f, 50, 60)} f={f} />
    </g>
  )
}

// ---------------- 3. Stopwatch ----------------

const Stopwatch = ({ f }: { f: number }) => {
  const fwd = progress(f, 8, 52, linear)
  const rew = progress(f, 60, 84)
  const df = f < 60 ? lerp(FWD[0], FWD[1], fwd) : lerp(FWD[1], MOMENT, rew)
  // The hand sweeps forward with the play, then spins back as it rewinds.
  const handAngle = f < 60 ? -90 + 300 * fwd : -90 + 300 * (1 - rew)
  const R = 250
  const c = { x: 960, y: 350 }
  const land = hump(f, 84, 88, 100, 116)
  const a = (handAngle * Math.PI) / 180
  const ticks = Array.from({ length: 60 }, (_, i) => i)
  const arcEnd = ((handAngle + 90) / 360) * 2 * Math.PI
  return (
    <g>
      <g filter="url(#mGlow)">
        <circle cx={c.x} cy={c.y} r={R} fill="none" stroke={land > 0 ? ORANGE : '#3a4660'} strokeWidth={land > 0 ? 3 + 3 * land : 2} />
        {ticks.map((i) => {
          const t = (i / 60) * Math.PI * 2
          const L = i % 5 === 0 ? 18 : 8
          return <line key={i} x1={c.x + Math.cos(t) * (R - 4)} y1={c.y + Math.sin(t) * (R - 4)} x2={c.x + Math.cos(t) * (R - 4 - L)} y2={c.y + Math.sin(t) * (R - 4 - L)} stroke="#6b7690" strokeWidth={i % 5 === 0 ? 3 : 1.5} />
        })}
        {/* the swept arc, cyan going forward, orange coming back */}
        {arcEnd > 0.02 && (
          <path
            d={`M${c.x} ${c.y - R - 14} A${R + 14} ${R + 14} 0 ${arcEnd > Math.PI ? 1 : 0} 1 ${c.x + Math.sin(arcEnd) * (R + 14)} ${c.y - Math.cos(arcEnd) * (R + 14)}`}
            fill="none"
            stroke={f < 60 ? CYAN : ORANGE}
            strokeWidth={5}
            strokeLinecap="round"
          />
        )}
        <line x1={c.x} y1={c.y} x2={c.x + Math.cos(a) * (R - 30)} y2={c.y + Math.sin(a) * (R - 30)} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
        <circle cx={c.x} cy={c.y} r={8} fill="#fff" />
      </g>
      <defs>
        <clipPath id="dialClip">
          <circle cx={c.x} cy={c.y} r={R - 26} />
        </clipPath>
      </defs>
      <g clipPath="url(#dialClip)" filter="url(#mGlow)" opacity={0.95}>
        <Play df={df} c={c} k={8} trailFrom={f < 60 ? FWD[0] : lerp(FWD[0], MOMENT - 6, rew)} opacity={progress(f, 0, 8)} />
      </g>
      {land > 0 &&
        [0, 1, 2].map((k) => {
          const ph = clamp01((f - 84 - k * 7) / 26)
          return ph > 0 && ph < 1 ? <circle key={k} cx={c.x} cy={c.y} r={R + 10 + 50 * ph} fill="none" stroke={ORANGE} strokeWidth={3} opacity={(1 - ph) * 0.8} /> : null
        })}
    </g>
  )
}

export const MomentOption = ({ variant }: { variant: 1 | 2 | 3 }) => {
  const f = useCurrentFrame()
  const out = 1 - progress(f, 118, 130)
  return (
    <AbsoluteFill style={{ backgroundColor: '#07080a' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Defs />
        <g opacity={out}>
          {variant === 1 && <Rewind f={f} />}
          {variant === 2 && <Memory f={f} />}
          {variant === 3 && <Stopwatch f={f} />}
        </g>
        <rect width={1920} height={1080} fill="url(#mVignette)" />
        <Text f={f} />
      </svg>
    </AbsoluteFill>
  )
}

