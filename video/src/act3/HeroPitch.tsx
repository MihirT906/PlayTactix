// The hero's Tapp'd plot on a real match window (../match/games.ts), drawn into any rectangle of the screen: the full
// plot, the plot beside a panel, a TV in the payoff. Every mark comes from the tracking and event data, labelled the
// way the app labels it. Drawings (links, arrows) are passed in, as the user made them.
import type { Pt } from '../anim'
import { clamp01 } from '../anim'
import type { MatchData } from '../match/match'
import { C, LINES, Pill, type Rect, SANS, type View } from './Pitch'

export type HeroLayers = {
  pitchControl?: number
  playerFocus?: number
  passProb?: number
  passDraw?: number // 0 → 1, the lines drawing out from the player on the ball
}

/** A Link Players line between two players, with its opacity. */
export type Link = { a: number; b: number; o: number }
/** A Draw Arrow annotation in pitch metres; `t` draws it from tail to head. */
export type Arrow = { from: Pt; to: Pt; o: number; t?: number }

const PASS_THRESHOLD = 0.65 // the app's line between a safe pass (option colour) and a risky one
const RISKY = '#CD2800' // the app draws risky options in the option colour, inverted
const LINK = C.mark
const ARROW = '#ffffff'

export const HeroPitch = ({
  id,
  m,
  view,
  clip,
  df,
  layers = {},
  focus = null,
  links = [],
  arrows = [],
  under,
  over,
  options: optionsOverride,
  labelSize,
  tagSide = 'above',
}: {
  id: string
  m: MatchData
  view: View
  clip: Rect
  df: number
  layers?: HeroLayers
  focus?: number | null
  links?: Link[]
  arrows?: Arrow[]
  /** Extra marks under the players (and over them), drawn with the plot's projection. */
  under?: (P: Project, k: number) => React.ReactNode
  over?: (P: Project, k: number) => React.ReactNode
  /** Passing options to draw in place of the data's own (Pass Probability). */
  options?: { from: number; to: number; p: number }[]
  /** Text size for name tags and percentages, in place of the one scaled to the plot. */
  labelSize?: number
  /** Where the focused player's name tag goes. */
  tagSide?: 'above' | 'left'
}) => {
  const { cx, cy, k } = view
  const P = (x: number, y: number) => ({ x: cx + k * x, y: cy - k * y })
  const rect = (x0: number, y0: number, x1: number, y1: number) => {
    const a = P(x0, y1)
    return { x: a.x, y: a.y, width: (x1 - x0) * k, height: (y1 - y0) * k }
  }
  const poly = (pts: [number, number][]) => pts.map(([x, y]) => `${(cx + k * x).toFixed(1)},${(cy - k * y).toFixed(1)}`).join(' ')

  const pos = m.players.map((_, i) => m.playerPos(i, df))
  const scr = pos.map((p) => P(p.x, p.y))
  const dotR = Math.max(9, 1.15 * k)
  const label = labelSize ?? Math.min(22, Math.max(14, 1.45 * k))
  const ball = m.ballPos(df)
  const bp = P(ball.x, ball.y)
  const h = m.holderAt(df)

  const pc = layers.pitchControl ?? 0
  const fo = focus !== null ? (layers.playerFocus ?? 0) : 0
  const pass = layers.passProb ?? 0
  const options = pass > 0 ? (optionsOverride ?? m.optionsAt(df)) : []
  const draw = layers.passDraw ?? 1

  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} />
        </clipPath>
        <clipPath id={`${id}-pitch`}>
          <rect {...rect(-52.5, -34, 52.5, 34)} />
        </clipPath>
        <filter id={`${id}-blur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={k * 0.8} />
        </filter>
        <marker id={`${id}-arrowhead`} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={3.2} markerHeight={3.2} orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill={ARROW} />
        </marker>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} fill={C.frame} />
        <rect {...rect(-58, -38, 58, 38)} fill={C.margin} />
        <rect {...rect(-52.5, -34, 52.5, 34)} fill={C.grass} />
        {[0, 2, 4, 6, 8, 10].map((s) => (
          <rect key={s} {...rect(-52.5 + s * 8.75, -34, -52.5 + (s + 1) * 8.75, 34)} fill={C.stripe} />
        ))}

        {pc > 0 && <PitchControl id={id} m={m} P={P} k={k} pos={pos} opacity={pc} />}

        <g fill="none" stroke={C.line} strokeWidth={Math.max(1.5, k / 3)} strokeLinejoin="round">
          {LINES.map((l, i) => (
            <polyline key={i} points={poly(l)} />
          ))}
        </g>

        {under?.(P, k)}

        {links.map(({ a, b, o }, n) => {
          if (o <= 0) return null
          const A = scr[a]
          const B = scr[b]
          const dist = Math.hypot(pos[a].x - pos[b].x, pos[a].y - pos[b].y)
          return (
            <g key={n} opacity={o}>
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={LINK} strokeWidth={Math.max(2.5, k * 0.45)} strokeLinecap="round" />
              <Pill x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - label * 1.2} text={`${dist.toFixed(1)}m`} size={label} color={LINK} />
            </g>
          )
        })}

        {fo > 0 && focus !== null && <FocusUnder m={m} i={focus} df={df} P={P} k={k} opacity={fo} />}

        {options.length > 0 && (
          <g opacity={pass}>
            {options.map((o, i) => {
              const a = scr[o.from]
              const b = scr[o.to]
              const t = clamp01(draw * 1.6 - i * 0.2)
              return <line key={i} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * t} y2={a.y + (b.y - a.y) * t} stroke={o.p >= PASS_THRESHOLD ? C.option : RISKY} strokeWidth={Math.max(2.5, k * 0.4)} strokeLinecap="round" />
            })}
          </g>
        )}

        {scr.map((s, i) => (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r={dotR} fill={m.kit(i).shirt} stroke="#0d1a22" strokeWidth={Math.max(1, k * 0.19)} />
            <text x={s.x} y={s.y + dotR * 0.38} fontFamily={SANS} fontSize={dotR * 1.05} fontWeight={700} fill={m.kit(i).number} textAnchor="middle">
              {m.players[i].num}
            </text>
          </g>
        ))}
        {h !== null && <circle cx={scr[h].x} cy={scr[h].y} r={dotR + 0.7 * k} fill="none" stroke={C.possession} strokeWidth={Math.max(2, 0.43 * k)} />}
        <circle cx={bp.x} cy={bp.y} r={Math.max(4, 0.57 * k)} fill="#fff" stroke="#1d2128" strokeWidth={Math.max(1, 0.19 * k)} />

        {arrows.map(({ from, to, o, t = 1 }, n) => {
          if (o <= 0 || t <= 0) return null
          const A = P(from.x, from.y)
          const B0 = P(to.x, to.y)
          const B = { x: A.x + (B0.x - A.x) * t, y: A.y + (B0.y - A.y) * t }
          return (
            <g key={n} opacity={o}>
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#0d1a22" strokeOpacity={0.45} strokeWidth={Math.max(5, k * 0.7)} strokeLinecap="round" />
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={ARROW} strokeWidth={Math.max(3, k * 0.45)} strokeLinecap="round" markerEnd={`url(#${id}-arrowhead)`} />
            </g>
          )
        })}

        {over?.(P, k)}

        {fo > 0 && focus !== null && (
          <g opacity={fo}>
            <circle cx={scr[focus].x} cy={scr[focus].y} r={dotR * 1.6} fill="none" stroke={C.mark} strokeWidth={Math.max(3, 0.16 * k)} />
            <Pill x={tagSide === 'left' ? scr[focus].x - dotR * 1.9 - label * 0.32 * m.focusLabel(focus).length : scr[focus].x} y={tagSide === 'left' ? scr[focus].y : scr[focus].y - dotR - label * 1.6} text={m.focusLabel(focus)} size={label} />
          </g>
        )}
        {options.length > 0 && (
          <g opacity={pass}>
            {options.map((o, i) => {
              const t = clamp01((draw * 1.6 - i * 0.2 - 0.85) / 0.15)
              if (t <= 0) return null
              const a = scr[o.from]
              const b = scr[o.to]
              return <Pill key={i} x={a.x + (b.x - a.x) * 0.55} y={a.y + (b.y - a.y) * 0.55} text={`${Math.round(o.p * 100)}%`} size={labelSize ?? label * 1.3} color={o.p >= PASS_THRESHOLD ? C.option : '#ff7a5c'} opacity={t} />
            })}
          </g>
        )}
      </g>
    </g>
  )
}

export type Project = (x: number, y: number) => Pt

/** Who would win the ball if it arrived there, shaded in each team's colour. */
const PitchControl = ({ id, m, P, k, pos, opacity }: { id: string; m: MatchData; P: Project; k: number; pos: Pt[]; opacity: number }) => {
  const NX = 42
  const NY = 28
  const dx = 105 / NX
  const dy = 68 / NY
  const cells = []
  for (let a = 0; a < NX; a++)
    for (let b = 0; b < NY; b++) {
      const x = -52.5 + (a + 0.5) * dx
      const y = -34 + (b + 0.5) * dy
      let th = Infinity
      let ta = Infinity
      pos.forEach((p, i) => {
        const t = Math.hypot(p.x - x, p.y - y) / 7
        if (m.players[i].team === 'h') th = Math.min(th, t)
        else ta = Math.min(ta, t)
      })
      const home = 1 / (1 + Math.exp((th - ta) / 0.18))
      const strength = Math.abs(home - 0.5) * 2
      const tl = P(x - dx / 2 - 0.05, y + dy / 2 + 0.05)
      cells.push(<rect key={`${a}-${b}`} x={tl.x} y={tl.y} width={dx * k + 0.5} height={dy * k + 0.5} fill={home > 0.5 ? m.teams.h.shirt : m.teams.a.shirt} fillOpacity={(home > 0.5 ? 0.6 : 0.4) * strength} />)
    }
  return (
    <g clipPath={`url(#${id}-pitch)`} opacity={opacity}>
      <g filter={`url(#${id}-blur)`}>{cells}</g>
    </g>
  )
}

/** Player Focus, under the players: a spotlight and the trail of the last 1.4s. */
const FocusUnder = ({ m, i, df, P, k, opacity }: { m: MatchData; i: number; df: number; P: Project; k: number; opacity: number }) => {
  const now = m.playerPos(i, df)
  const at = P(now.x, now.y)
  const N = 14
  const trail: Pt[] = []
  for (let j = N; j >= 0; j--) {
    const p = m.playerPos(i, df - j)
    trail.push(P(p.x, p.y))
  }
  return (
    <g opacity={opacity}>
      {trail.slice(1).map((p, j) => (
        <line key={j} x1={trail[j].x} y1={trail[j].y} x2={p.x} y2={p.y} stroke={C.mark} strokeOpacity={(j + 1) / N} strokeWidth={Math.max(2, k * 0.45)} strokeLinecap="round" />
      ))}
      <circle cx={at.x} cy={at.y} r={k * 4} fill="#fff" opacity={0.22} />
      <circle cx={at.x} cy={at.y} r={k * 2.6} fill="#fff" opacity={0.25} />
    </g>
  )
}
