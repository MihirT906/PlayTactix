// The fan's scene, after CH 9: the crew behind the pundit. The push-in carries through the TV into the studio: the touchscreen from CH 9
// fills the frame, the camera pulls back to the set (the pundit beside his screen), then swings past the set wall to
// the crew in the dark behind it, each lit by their own screens: the analyst tagging the match, the editor cutting
// the clip, the telestrator operator drawing the pundit's arrow, and the producer counting down.
// Drawn in its own world space (3500 x 1300); `s` is frames since the shot began. All people are made up.
import { type Key, lerp, progress, track } from '../anim'
import { SceneCaption } from '../TitleCard'
import { Soccer } from './channels/Soccer'

// The touchscreen, in world space: the 1600x900 TV picture at 0.75.
const SCREEN = { x: 250, y: 150, k: 0.75 }
const SCREEN_W = 1600 * SCREEN.k
const SCREEN_H = 900 * SCREEN.k

export const STUDIO_LEN = 138
// Camera keys: start exactly on the touchscreen (filling the frame), pull back to the set, swing to the crew.
const CAM: Key<[number, number, number]>[] = [
  [0, [SCREEN.x + SCREEN_W / 2, SCREEN.y + SCREEN_H / 2, 1920 / SCREEN_W]],
  [34, [980, 600, 1.0]],
  [48, [1080, 610, 0.98]],
  [92, [2700, 640, 0.86]],
]
// The crew light up one by one as the camera reaches them, then the scene dims under the caption.
const CREW_ON = [58, 66, 74, 82]
const CAPTION_AT = 88

const SUIT = '#2a2f3a'
const SKIN = '#c99a7b'

const Pundit = () => (
  <g transform="translate(1620 980)">
    {/* legs */}
    <rect x={-34} y={-250} width={30} height={250} rx={10} fill="#1f232b" />
    <rect x={6} y={-250} width={30} height={250} rx={10} fill="#1f232b" />
    <ellipse cx={-22} cy={2} rx={28} ry={10} fill="#0e1014" />
    <ellipse cx={24} cy={2} rx={28} ry={10} fill="#0e1014" />
    {/* jacket */}
    <path d="M-62 -230 Q-66 -430 0 -450 Q66 -430 62 -230 Z" fill={SUIT} />
    <path d="M-14 -446 L0 -380 L14 -446" fill="#e9e6dc" />
    <path d="M-4 -440 L0 -330 L4 -440 Z" fill="#7a2f2a" />
    {/* the arm up toward the screen, the other by his side */}
    <path d="M-50 -420 L-150 -470 L-230 -560" stroke={SUIT} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx={-236} cy={-568} r={15} fill={SKIN} />
    <path d="M52 -420 Q70 -330 60 -250" stroke={SUIT} strokeWidth={32} strokeLinecap="round" fill="none" />
    <circle cx={60} cy={-244} r={14} fill={SKIN} />
    {/* head */}
    <rect x={-14} y={-478} width={28} height={34} rx={8} fill={SKIN} />
    <ellipse cx={0} cy={-510} rx={40} ry={46} fill={SKIN} />
    <path d="M-40 -520 Q-36 -566 4 -562 Q40 -560 40 -520 Q20 -540 -40 -520 Z" fill="#2b2420" />
    <ellipse cx={-16} cy={-508} rx={4} ry={5} fill="#1d1d1d" />
    <path d="M-24 -486 Q-12 -478 0 -486" stroke="#7a4a36" strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
)

const Set = () => (
  <g>
    <defs>
      <linearGradient id="stWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1d3a63" />
        <stop offset="1" stopColor="#13284a" />
      </linearGradient>
      <linearGradient id="stFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a2233" />
        <stop offset="1" stopColor="#0d121c" />
      </linearGradient>
      <radialGradient id="stGlow" cx="0.5" cy="0.35" r="0.6">
        <stop offset="0" stopColor="#7fb2ff" stopOpacity="0.3" />
        <stop offset="1" stopColor="#7fb2ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="stSpot" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#bfd4ff" stopOpacity="0.28" />
        <stop offset="1" stopColor="#bfd4ff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-200} y={-200} width={2150} height={1180} fill="url(#stWall)" />
    {/* light strips on the set wall */}
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={-120 + i * 230} y={-200} width={14} height={1180} fill="#5d8fd6" opacity={0.22} />
    ))}
    <rect x={-200} y={980} width={2150} height={400} fill="url(#stFloor)" />
    <ellipse cx={900} cy={1000} rx={900} ry={70} fill="url(#stSpot)" />
    {/* the touchscreen on its stand */}
    <rect x={SCREEN.x - 22} y={SCREEN.y - 22} width={SCREEN_W + 44} height={SCREEN_H + 44} rx={14} fill="#0b0e14" />
    <g transform={`translate(${SCREEN.x} ${SCREEN.y}) scale(${SCREEN.k})`}>
      <Soccer.Bare />
    </g>
    <rect x={SCREEN.x + SCREEN_W / 2 - 40} y={SCREEN.y + SCREEN_H + 22} width={80} height={980 - SCREEN.y - SCREEN_H - 22} fill="#0b0e14" />
    <rect x={SCREEN.x + SCREEN_W / 2 - 200} y={970} width={400} height={14} rx={6} fill="#0b0e14" />
    <Pundit />
    {/* the back of the set: a flat wall with its bracing, then the dark beyond it */}
    <rect x={1950} y={-200} width={70} height={1580} fill="#0d1118" />
    <path d="M2020 -100 L2120 200 M2020 400 L2120 700" stroke="#202733" strokeWidth={18} />
    {/* cables across the floor */}
    <path d="M1900 1040 Q2300 1010 2600 1060 T3400 1040" stroke="#202733" strokeWidth={10} fill="none" />
  </g>
)

/** A screen and the glow it throws on its operator. */
const Monitor = ({ x, y, w, h, on, children }: { x: number; y: number; w: number; h: number; on: number; children?: React.ReactNode }) => (
  <g>
    <ellipse cx={x + w / 2} cy={y + h + 120} rx={w * 0.85} ry={220} fill="url(#stGlow)" opacity={on} />
    <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={6} fill="#07090d" />
    <rect x={x} y={y} width={w} height={h} fill="#0f1726" />
    <g opacity={on}>{children}</g>
    <rect x={x + w / 2 - 8} y={y + h + 8} width={16} height={40} fill="#07090d" />
  </g>
)

/** A crew member seen from behind, sitting at a desk (or standing, for the producer). */
const Back = ({ x, y, top, headset = false, standing = false }: { x: number; y: number; top: string; headset?: boolean; standing?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {!standing && <rect x={-70} y={-10} width={140} height={150} rx={18} fill="#1a1f29" />}
    <path d={standing ? 'M-80 220 Q-84 0 0 -20 Q84 0 80 220 Z' : 'M-80 120 Q-84 -40 0 -60 Q84 -40 80 120 Z'} fill={top} />
    <ellipse cx={0} cy={standing ? -70 : -110} rx={46} ry={52} fill="#2b2420" />
    {headset && (
      <g>
        <path d={`M-48 ${standing ? -76 : -116} Q0 ${standing ? -150 : -190} 48 ${standing ? -76 : -116}`} stroke="#0b0d11" strokeWidth={9} fill="none" />
        <ellipse cx={-50} cy={standing ? -68 : -108} rx={12} ry={18} fill="#0b0d11" />
        <path d={`M-48 ${standing ? -56 : -96} Q-40 ${standing ? -20 : -60} -6 ${standing ? -18 : -58}`} stroke="#0b0d11" strokeWidth={4} fill="none" />
      </g>
    )}
  </g>
)

const Crew = ({ s }: { s: number }) => {
  const on = CREW_ON.map((c) => progress(s, c, c + 8))
  // The producer counts down on his fingers: 3, 2, 1.
  const count = s < 96 ? 3 : s < 110 ? 2 : 1
  return (
    <g>
      <rect x={2020} y={-200} width={1600} height={1580} fill="#06080c" />
      {/* desks */}
      <rect x={2060} y={840} width={1180} height={26} fill="#151a22" />
      <rect x={2060} y={866} width={1180} height={300} fill="#0c0f15" />

      {/* the analyst: a match timeline full of tags */}
      <Monitor x={2110} y={560} w={300} h={180} on={on[0]}>
        <rect x={2110} y={560} width={300} height={110} fill="#2b5c34" />
        <rect x={2110} y={680} width={300} height={8} fill="#2a3a4f" />
        {[0.08, 0.17, 0.22, 0.38, 0.41, 0.55, 0.63, 0.71, 0.86, 0.93].map((t, i) => (
          <rect key={i} x={2114 + t * 290} y={694} width={6} height={34} rx={2} fill={['#ffd60a', '#32d7ff', '#ff6b3d'][i % 3]} />
        ))}
      </Monitor>
      <Back x={2260} y={930} top="#3a4252" />

      {/* the editor: two screens, a clip and its timeline */}
      <Monitor x={2470} y={540} w={230} h={150} on={on[1]}>
        <rect x={2470} y={540} width={230} height={150} fill="#36593c" />
        <circle cx={2560} cy={610} r={10} fill="#e9e6dc" />
        <circle cx={2620} cy={630} r={10} fill="#c0493a" />
      </Monitor>
      <Monitor x={2720} y={560} w={200} h={130} on={on[1]}>
        {[0, 1, 2, 3].map((r) => (
          <rect key={r} x={2730 + r * 20} y={580 + r * 26} width={160 - r * 30} height={16} rx={3} fill={['#3d8bfd', '#2bb5a8', '#fe7f2d', '#8a6bd6'][r]} />
        ))}
        <rect x={2830} y={566} width={3} height={118} fill="#fff" />
      </Monitor>
      <Back x={2690} y={930} top="#4a3e53" />

      {/* the telestrator operator: a tablet with the pitch, drawing the pundit's arrow */}
      <Monitor x={2990} y={600} w={210} h={130} on={on[2]}>
        <rect x={2990} y={600} width={210} height={130} fill="#2f6b38" />
        <path d={`M3020 700 Q${3070} ${620} ${lerp(3060, 3170, progress(s, 70, 110))} ${lerp(660, 630, progress(s, 70, 110))}`} stroke="#f4e23c" strokeWidth={5} fill="none" strokeLinecap="round" />
      </Monitor>
      <Back x={3100} y={930} top="#2f4a3e" headset />
      <path d={`M3160 900 L${lerp(3140, 3170, progress(s, 70, 110))} ${lerp(700, 640, progress(s, 70, 110))}`} stroke="#d8d8d8" strokeWidth={6} strokeLinecap="round" />

      {/* the producer, standing, counting down */}
      <g opacity={0.35 + 0.65 * on[3]}>
        <Back x={3360} y={820} top="#5a4632" headset standing />
        <g transform="translate(3440 660)">
          <rect x={-20} y={0} width={40} height={40} rx={12} fill={SKIN} />
          {Array.from({ length: count }, (_, i) => (
            <rect key={i} x={-18 + i * 13} y={-34} width={10} height={38} rx={5} fill={SKIN} />
          ))}
        </g>
        <path d="M3400 760 L3440 700" stroke="#5a4632" strokeWidth={28} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** The studio at frame `s` of the shot: the set, the crew, the dim and the caption. */
export const Studio = ({ s }: { s: number }) => {
  const pick = (i: number) => CAM.map(([k, v]) => [k, v[i]] as const)
  const cam = { cx: track(s, pick(0)), cy: track(s, pick(1)), z: track(s, pick(2)) }
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <rect width={1920} height={1080} fill="#06080c" />
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        <Set />
        <Crew s={s} />
      </g>
      <SceneCaption f={s} at={CAPTION_AT} to={STUDIO_LEN} lead="A TV breakdown" accent="needs a crew." />
    </svg>
  )
}
