// The website's logo intro (frontend/src/components/brand/BrandTitle.tsx), frame by frame: the logo's player starts
// inside the word as its A, then runs left to meet a ball bouncing in from off-screen, and a plain A pops into the gap
// it leaves. Same timings and easings as the site. `f` is frames since the intro began; drawn into a 1920x1080 SVG,
// centred on x = 960 with the word's baseline at `baseline`.
import { Easing } from 'remotion'
import { FPS, clamp01, lerp } from '../anim'
import { DISPLAY } from '../fonts'
import { BALL, LOGO_HEIGHT, LOGO_WIDTH, PLAYER_DARK_PATH, PLAYER_ORANGE_PATH } from './logoShapes'

const ms = (t: number) => (t / 1000) * FPS
const START = ms(250)
const BALL_LEN = ms(1300)
const RUN_AT = ms(250 + 450)
const RUN_LEN = ms(1300 - 450)
const POP_AT = RUN_AT + RUN_LEN * 0.35
const POP_LEN = ms(420)
/** Frames until the logo has settled. */
export const LOGO_INTRO_LEN = Math.ceil(START + BALL_LEN)

const IN_WORD_SCALE = 0.8
const IN_WORD_GAP_FIT = 0.9

const FALL = Easing.bezier(0.55, 0, 1, 0.45)
const RISE = Easing.bezier(0, 0.55, 0.45, 1)
const RUN_EASE = Easing.bezier(0.55, 0, 0.3, 1)
const ROLL_EASE = Easing.bezier(0.2, 0.6, 0.35, 1)
const POP_EASE = Easing.bezier(0, 0, 0.58, 1)
const REST_EASE = Easing.bezier(0.3, 0, 0.2, 1)

type Key = { at: number; v: number[]; ease?: (t: number) => number }
/** Keyframes on 0..1, each segment eased by the easing on its starting key (linear if none). */
function keys(t: number, ks: Key[]): number[] {
  if (t <= ks[0].at) return ks[0].v
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i].at) {
      const a = ks[i - 1]
      const u = (a.ease ?? ((x: number) => x))((t - a.at) / (ks[i].at - a.at))
      return a.v.map((v, j) => lerp(v, ks[i].v[j], u))
    }
  }
  return ks[ks.length - 1].v
}

let ctx: CanvasRenderingContext2D | null = null
function measure(text: string, size: number) {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return text.length * size * 0.5
  ctx.font = `800 ${size}px ${DISPLAY}`
  return ctx.measureText(text).width
}

export const AnimatedLogo = ({ f, size, baseline, ink = '#ffffff', accent = '#fe7f2d' }: { f: number; size: number; baseline: number; ink?: string; accent?: string }) => {
  // The site's layout: the mark 1.05em tall, then 0.14em, then the word with 0.02em letter-spacing.
  const markH = size * 1.05
  const markW = (markH * LOGO_WIDTH) / LOGO_HEIGHT
  const space = size * 0.02
  const wT = measure('T', size) + space
  const wA = measure('A', size) + space
  const wRest = measure("PP'D", size) + 4 * space
  const gapM = size * 0.14
  const total = markW + gapM + wT + wA + wRest
  const x0 = 960 - total / 2
  const aLeft = x0 + markW + gapM + wT

  // Where the player stands in for the A, and the gap the word opens for him.
  const gap = Math.max(0, markW * IN_WORD_SCALE * IN_WORD_GAP_FIT - wA)
  const runFrom = aLeft + (wA + gap) / 2 - (x0 + markW / 2)

  const run = RUN_EASE(clamp01((f - RUN_AT) / RUN_LEN))
  const [px, py, ps, lean] = keys(run, [
    { at: 0, v: [runFrom, 0, IN_WORD_SCALE, 0] },
    { at: 0.5, v: [runFrom * 0.45, -markH * 0.08, (IN_WORD_SCALE + 1) / 2, -8] },
    { at: 0.88, v: [-markH * 0.012, 0, 1, 2] },
    { at: 1, v: [0, 0, 1, 0] },
  ])

  const b = clamp01((f - START) / BALL_LEN)
  const roll = lerp(-(x0 + markW), 0, ROLL_EASE(b))
  const [lift] = keys(b, [
    { at: 0, v: [0.9], ease: FALL },
    { at: 0.38, v: [0], ease: RISE },
    { at: 0.6, v: [0.35], ease: FALL },
    { at: 0.78, v: [0], ease: RISE },
    { at: 0.88, v: [0.1], ease: FALL },
    { at: 1, v: [0] },
  ])

  const pop = POP_EASE(clamp01((f - POP_AT) / POP_LEN))
  const [aScale, aOpacity] = keys(pop, [
    { at: 0, v: [0, 0] },
    { at: 0.6, v: [1.2, 1] },
    { at: 1, v: [1, 1] },
  ])
  const restShift = gap * (1 - REST_EASE(clamp01((f - POP_AT) / POP_LEN)))

  const s = markH / LOGO_HEIGHT // logo units to pixels
  const top = baseline - markH
  const footX = x0 + markW / 2
  const aMid = aLeft + wA / 2
  const text = { fontFamily: DISPLAY, fontSize: size, fontWeight: 800, letterSpacing: space, fill: ink }

  return (
    <g>
      <text x={x0 + markW + gapM} y={baseline} {...text}>
        T
      </text>
      <g opacity={aOpacity} transform={`translate(${aMid} ${baseline}) scale(${Math.max(0.001, aScale)}) translate(${-aMid} ${-baseline})`}>
        <text x={aLeft} y={baseline} {...text}>
          A
        </text>
      </g>
      <text x={aLeft + wA + restShift} y={baseline} {...text}>
        PP'D
      </text>
      {/* the ball, bouncing in from off-screen */}
      <g transform={`translate(${roll} ${-lift * markH})`}>
        <circle cx={x0 + BALL.cx * s} cy={top + BALL.cy * s} r={BALL.r * s} fill={ink} />
      </g>
      {/* the player, about his feet */}
      <g transform={`translate(${px} ${py}) translate(${footX} ${baseline}) rotate(${lean}) scale(${ps}) translate(${-footX} ${-baseline})`}>
        <g transform={`translate(${x0} ${top}) scale(${s})`}>
          <path d={PLAYER_ORANGE_PATH} fill={accent} />
          <path d={PLAYER_DARK_PATH} fill={ink} />
        </g>
      </g>
    </g>
  )
}
