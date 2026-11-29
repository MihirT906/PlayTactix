// The fan's scene, after the push into the TV: the control room behind the broadcast. The TV picture never changes;
// the room around it does. It starts as the PROGRAM monitor filling the frame, exactly as the fan's TV did, then the
// camera pulls back to the wall of monitors and the crew at the desk in front of it, each lit by their own screens.
// The crew are making what the fan is watching: the telestrator operator's stylus drags the disc on the tablet and the
// same drag plays on the program monitor, the producer counts 3, 2, 1, the analyst tags, the editor cuts.
// Then "A TV breakdown needs a crew." `s` is frames since the scene began. All people are made up.
import { type Key, lerp, progress, track } from '../anim'
import { Broadcast } from '../match/Broadcast'
import { V, VF } from '../match/games'
import { SceneCaption } from '../TitleCard'
import { Soccer } from './channels/Soccer'

export const CONTROL_LEN = 112

/** The program monitor, in world space: the 1600x900 TV picture at 0.5. */
const PM = { x: 950, y: 120, k: 0.5 }
const PM_W = 1600 * PM.k
const PM_H = 900 * PM.k
const SIDE = [
  { x: 470, y: 130, df: VF.carry + 20, zoom: 1 },
  { x: 470, y: 380, df: VF.win, zoom: 0 },
  { x: 1830, y: 130, df: VF.pass, zoom: 0 },
  { x: 1830, y: 380, df: VF.receive, zoom: 1 },
]
const SIDE_W = 400
const SIDE_H = 225

// The drag on the touchscreen (Soccer's frame c) carries on from where the fan's TV held it, in time with the stylus.
export const HOLD_C = 16
const DRAG = [22, 60] as const
const dragC = (s: number) => lerp(HOLD_C, Soccer.DRAG_END, progress(s, ...DRAG))

const CAM: Key<[number, number, number]>[] = [
  [0, [PM.x + PM_W / 2, PM.y + PM_H / 2, 1920 / PM_W]],
  [6, [PM.x + PM_W / 2, PM.y + PM_H / 2, 1920 / PM_W]],
  [48, [1350, 560, 0.76]],
]
const CREW_ON = [24, 32, 40, 48]
const CAPTION_AT = 72

const Washout = () => (
  <filter id="crWash" colorInterpolationFilters="sRGB">
    <feColorMatrix type="saturate" values="0.55" />
    <feComponentTransfer>
      <feFuncR type="linear" slope="0.8" intercept="0.08" />
      <feFuncG type="linear" slope="0.8" intercept="0.08" />
      <feFuncB type="linear" slope="0.8" intercept="0.09" />
    </feComponentTransfer>
  </filter>
)

const Screen = ({ x, y, w, h, label, children }: { x: number; y: number; w: number; h: number; label?: string; children: React.ReactNode }) => (
  <g>
    <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={6} fill="#0a0c10" />
    <clipPath id={`cr-${x}-${y}`}>
      <rect x={x} y={y} width={w} height={h} />
    </clipPath>
    <g clipPath={`url(#cr-${x}-${y})`}>{children}</g>
    {label && (
      <g>
        <rect x={x} y={y - 34} width={label.length * 13 + 20} height={24} rx={4} fill={label === 'PROGRAM' ? '#c62828' : '#2a313d'} />
        <text x={x + 10} y={y - 16} fontFamily="Helvetica Neue, Arial, sans-serif" fontSize={16} fontWeight={800} fill="#fff" letterSpacing={1}>
          {label}
        </text>
      </g>
    )}
  </g>
)

/** A crew member seen from behind at the desk (or standing, for the producer). */
const Back = ({ x, y, top, headset = false, standing = false }: { x: number; y: number; top: string; headset?: boolean; standing?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {!standing && <rect x={-70} y={-10} width={140} height={150} rx={18} fill="#1a1f29" />}
    <path d={standing ? 'M-80 220 Q-84 0 0 -20 Q84 0 80 220 Z' : 'M-80 120 Q-84 -40 0 -60 Q84 -40 80 120 Z'} fill={top} />
    <ellipse cx={0} cy={standing ? -70 : -110} rx={46} ry={52} fill="#2b2420" />
    {headset && (
      <g>
        <path d={`M-48 ${standing ? -76 : -116} Q0 ${standing ? -150 : -190} 48 ${standing ? -76 : -116}`} stroke="#0b0d11" strokeWidth={9} fill="none" />
        <ellipse cx={-50} cy={standing ? -68 : -108} rx={12} ry={18} fill="#0b0d11" />
      </g>
    )}
  </g>
)

const Glow = ({ x, y, w, on }: { x: number; y: number; w: number; on: number }) => (
  <ellipse cx={x} cy={y} rx={w} ry={200} fill="url(#crGlow)" opacity={on} />
)

export const ControlRoom = ({ s }: { s: number }) => {
  const pick = (i: number) => CAM.map(([k, v]) => [k, v[i]] as const)
  const cam = { cx: track(s, pick(0)), cy: track(s, pick(1)), z: track(s, pick(2)) }
  const c = dragC(s)
  const on = CREW_ON.map((t) => progress(s, t, t + 8))
  const count = s < 38 ? 3 : s < 48 ? 2 : 1
  // The operator's stylus follows the dragged disc, on the tablet.
  const TAB = { x: 1460, y: 650, w: 240, h: 135 }
  const dp = Soccer.dragPoint(c)
  const stylus = { x: TAB.x + (dp.x / 1600) * TAB.w, y: TAB.y + (dp.y / 900) * TAB.h }
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <Washout />
        <radialGradient id="crGlow" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#7fb2ff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#7fb2ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="#05070a" />
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        {/* the monitor wall */}
        <rect x={360} y={40} width={1980} height={660} rx={10} fill="#0d1016" />
        <Screen x={PM.x} y={PM.y} w={PM_W} h={PM_H} label="PROGRAM">
          <g transform={`translate(${PM.x} ${PM.y}) scale(${PM.k})`} filter="url(#crWash)">
            <Soccer.Picture c={c} />
          </g>
          <g transform={`translate(${PM.x} ${PM.y}) scale(${PM.k})`}>
            <Soccer.Ink c={c} />
          </g>
        </Screen>
        {SIDE.map((m, i) => (
          <Screen key={i} x={m.x} y={m.y} w={SIDE_W} h={SIDE_H} label={`CAM ${i + 1}`}>
            <g transform={`translate(${m.x} ${m.y}) scale(${SIDE_W / 640})`} filter="url(#crWash)" opacity={0.85}>
              <Broadcast df={m.df} zoomOn={m.zoom ? V.FORNAROLI : null} zoom={m.zoom} />
            </g>
          </Screen>
        ))}

        {/* the desk and the crew, each lit by their own screens */}
        <rect x={300} y={790} width={2140} height={28} fill="#161a22" />
        <rect x={300} y={818} width={2140} height={420} fill="#0b0d12" />

        {/* the analyst: a match timeline full of tags */}
        <Glow x={650} y={820} w={260} on={on[0]} />
        <Screen x={520} y={650} w={260} h={135}>
          <rect x={520} y={650} width={260} height={135} fill="#121a26" />
          <rect x={530} y={700} width={240} height={6} fill="#2a3a4f" />
          {[0.08, 0.17, 0.26, 0.38, 0.47, 0.55, 0.66, 0.74, 0.86, 0.93].map((t, i) => (
            <rect key={i} x={532 + t * 236} y={712} width={6} height={30 * Math.min(1, Math.max(0, (s - 24 - i * 3) / 6))} rx={2} fill={['#ffd60a', '#32d7ff', '#ff6b3d'][i % 3]} opacity={on[0]} />
          ))}
        </Screen>
        <Back x={650} y={930} top="#3a4252" />

        {/* the editor: cutting the replay */}
        <Glow x={1100} y={820} w={260} on={on[1]} />
        <Screen x={980} y={650} w={240} h={135}>
          <rect x={980} y={650} width={240} height={135} fill="#121a26" />
          {[0, 1, 2].map((r) => (
            <rect key={r} x={990 + r * 18} y={668 + r * 34} width={180 - r * 40} height={22} rx={3} fill={['#3d8bfd', '#2bb5a8', '#fe7f2d'][r]} opacity={on[1]} />
          ))}
          <rect x={990 + 200 * ((s % 40) / 40)} y={656} width={3} height={124} fill="#fff" opacity={on[1]} />
        </Screen>
        <Back x={1100} y={930} top="#4a3e53" />

        {/* the telestrator operator: the same drag, on the tablet, under the stylus */}
        <Glow x={1580} y={820} w={260} on={on[2]} />
        <Screen x={TAB.x} y={TAB.y} w={TAB.w} h={TAB.h}>
          <g transform={`translate(${TAB.x} ${TAB.y}) scale(${TAB.w / 1600})`} opacity={0.4 + 0.6 * on[2]}>
            <Soccer.Board c={c} />
          </g>
        </Screen>
        <Back x={1580} y={930} top="#2f4a3e" headset />
        <path d={`M1610 880 L${stylus.x + 6} ${stylus.y + 4}`} stroke="#d8d8d8" strokeWidth={7} strokeLinecap="round" />
        <circle cx={stylus.x} cy={stylus.y} r={4} fill="#f4e23c" opacity={on[2]} />

        {/* the producer, standing, counting down */}
        <g opacity={0.35 + 0.65 * on[3]}>
          <Back x={2060} y={820} top="#5a4632" headset standing />
          <g transform="translate(2140 650)">
            <rect x={-20} y={0} width={40} height={40} rx={12} fill="#c99a7b" />
            {Array.from({ length: count }, (_, i) => (
              <rect key={i} x={-18 + i * 13} y={-34} width={10} height={38} rx={5} fill="#c99a7b" />
            ))}
          </g>
          <path d="M2100 760 L2140 700" stroke="#5a4632" strokeWidth={28} strokeLinecap="round" />
        </g>
      </g>
      <SceneCaption f={s} at={CAPTION_AT} to={CONTROL_LEN} lead="A TV breakdown" accent="needs a crew." />
    </svg>
  )
}
