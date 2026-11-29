// The locker room at a smaller club, used in Act 0 (the coach struggling with a laptop and a whiteboard) and in
// Act 3's payoff (the same room, the clip on the wall TV). A wide shot from the corner, in screen space 1920x1080:
// the whiteboard on the left, the laptop on a low bench in the middle, the coach standing between them, and five
// players on the bench along the right wall, facing him.
import type { ReactNode } from 'react'
import { type Pt, armPath, lerp } from '../anim'
import { COACH, SQUAD } from '../coachLook'

// ---------------- The room ----------------

export const FLOOR_Y = 780

export const RoomDefs = () => (
  <defs>
    <linearGradient id="lrmWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4a5a52" />
      <stop offset="1" stopColor="#56675d" />
    </linearGradient>
    <linearGradient id="lrmFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3c433f" />
      <stop offset="1" stopColor="#2a2f2c" />
    </linearGradient>
  </defs>
)

/** Walls, tiles, floor, the strip lights and the kit pegs. `tv` hangs the wall TV (the payoff); without it the wall
 * is bare there. */
export const Room = ({ lights = 1 }: { lights?: number }) => (
  <g>
    <rect width={1920} height={1080} fill="url(#lrmWall)" />
    {/* tiles on the lower wall */}
    <rect y={430} width={1920} height={FLOOR_Y - 430} fill="#647468" />
    {Array.from({ length: 25 }, (_, i) => (
      <rect key={`v${i}`} x={i * 80} y={430} width={2} height={FLOOR_Y - 430} fill="#566559" />
    ))}
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={`h${i}`} y={430 + i * 50} width={1920} height={2} fill="#566559" />
    ))}
    <rect y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="url(#lrmFloor)" />
    <rect y={FLOOR_Y - 6} width={1920} height={8} fill="#3a453e" />
    {/* the strip lights */}
    {[360, 1260].map((x) => (
      <g key={x}>
        <rect x={x} y={26} width={420} height={18} rx={5} fill="#dfe9e2" opacity={0.35 + 0.65 * lights} />
        <ellipse cx={x + 210} cy={60} rx={320} ry={60} fill="#eef6f0" opacity={0.08 * lights} />
      </g>
    ))}
    {/* kit pegs with bibs, above the players' bench */}
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i} transform={`translate(${1210 + i * 130} 250)`}>
        <circle r={6} fill="#9aa39d" />
        <path d="M-30 8 L-14 0 L14 0 L30 8 L23 34 L16 29 L16 96 L-16 96 L-16 29 L-23 34 Z" fill={i % 2 ? SQUAD.bibDark : SQUAD.bib} opacity={0.85} />
      </g>
    ))}
    {/* the players' bench along the right wall */}
    <rect x={1130} y={700} width={800} height={26} rx={4} fill="#7a5a3c" />
    <rect x={1130} y={726} width={800} height={12} fill="#5e452e" />
    {[1170, 1500, 1850].map((x) => (
      <rect key={x} x={x} y={738} width={16} height={FLOOR_Y + 20 - 738} fill="#4a3828" />
    ))}
  </g>
)

// ---------------- The whiteboard ----------------

export const BOARD = { x: 100, y: 300, w: 520, h: 330 }
const PITCH = { x: BOARD.x + 40, y: BOARD.y + 40, w: BOARD.w - 80, h: BOARD.h - 80 }
/** A point on the printed pitch, from 0..1 across and down. */
export const boardPt = (u: number, v: number): Pt => ({ x: PITCH.x + u * PITCH.w, y: PITCH.y + v * PITCH.h })

// The right-back's run round the outside, drawn as a big arrow along the top of the printed pitch.
const RUN: Pt[] = [boardPt(0.62, 0.3), boardPt(0.5, 0.08), boardPt(0.3, 0.06), boardPt(0.14, 0.2)]
const runPoints = (t: number) => {
  const pts: string[] = []
  const N = 40
  for (let i = 0; i <= N * t; i++) {
    const u = i / N
    const a = 1 - u
    const p = {
      x: a * a * a * RUN[0].x + 3 * a * a * u * RUN[1].x + 3 * a * u * u * RUN[2].x + u * u * u * RUN[3].x,
      y: a * a * a * RUN[0].y + 3 * a * a * u * RUN[1].y + 3 * a * u * u * RUN[2].y + u * u * u * RUN[3].y,
    }
    pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`)
  }
  return pts.join(' ')
}
/** Where the marker tip is while the arrow draws. */
export const markerTip = (t: number): Pt => {
  const u = Math.max(0, Math.min(1, t))
  const a = 1 - u
  return {
    x: a * a * a * RUN[0].x + 3 * a * a * u * RUN[1].x + 3 * a * u * u * RUN[2].x + u * u * u * RUN[3].x,
    y: a * a * a * RUN[0].y + 3 * a * a * u * RUN[1].y + 3 * a * u * u * RUN[2].y + u * u * u * RUN[3].y,
  }
}

const MAGNETS: { at: Pt; c: string }[] = [
  { at: boardPt(0.62, 0.3), c: '#2f6fdb' },
  { at: boardPt(0.5, 0.5), c: '#2f6fdb' },
  { at: boardPt(0.42, 0.75), c: '#2f6fdb' },
  { at: boardPt(0.28, 0.32), c: '#c84a3a' },
  { at: boardPt(0.22, 0.55), c: '#c84a3a' },
  { at: boardPt(0.26, 0.78), c: '#c84a3a' },
]
export const MAGNET_FROM = boardPt(0.45, 0.2)
export const MAGNET_TO = boardPt(0.2, 0.13)

/** `draw` 0..1 draws the arrow; `rub` 0..1 turns it into a grey smear; `magnet` 0..1 slides one into the gap. */
export const Whiteboard = ({ draw = 0, rub = 0, magnet = 0, x = 0, scale = 1 }: { draw?: number; rub?: number; magnet?: number; x?: number; scale?: number }) => {
  const m = { x: lerp(MAGNET_FROM.x, MAGNET_TO.x, magnet), y: lerp(MAGNET_FROM.y, MAGNET_TO.y, magnet) }
  const head = markerTip(1)
  const back = markerTip(0.92)
  const ang = Math.atan2(head.y - back.y, head.x - back.x)
  const hp = (s: number) => ({ x: head.x - 28 * Math.cos(ang) - s * 16 * Math.sin(ang), y: head.y - 28 * Math.sin(ang) + s * 16 * Math.cos(ang) })
  return (
    <g transform={`translate(${x} 0) translate(${BOARD.x} ${BOARD.y + BOARD.h}) scale(${scale}) translate(${-BOARD.x} ${-BOARD.y - BOARD.h})`}>
      {/* stand and wheels */}
      <path d={`M${BOARD.x + 60} ${BOARD.y + BOARD.h} L${BOARD.x + 30} ${FLOOR_Y + 40} M${BOARD.x + BOARD.w - 60} ${BOARD.y + BOARD.h} L${BOARD.x + BOARD.w - 30} ${FLOOR_Y + 40}`} stroke="#59605c" strokeWidth={12} />
      <circle cx={BOARD.x + 30} cy={FLOOR_Y + 48} r={12} fill="#222" />
      <circle cx={BOARD.x + BOARD.w - 30} cy={FLOOR_Y + 48} r={12} fill="#222" />
      <rect x={BOARD.x - 12} y={BOARD.y - 12} width={BOARD.w + 24} height={BOARD.h + 24} rx={8} fill="#b9bdb6" />
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} fill="#f1f2ee" />
      <g fill="none" stroke="#7e9a86" strokeWidth={4}>
        <rect x={PITCH.x} y={PITCH.y} width={PITCH.w} height={PITCH.h} />
        <path d={`M${PITCH.x + PITCH.w / 2} ${PITCH.y} V${PITCH.y + PITCH.h}`} />
        <circle cx={PITCH.x + PITCH.w / 2} cy={PITCH.y + PITCH.h / 2} r={36} />
        <rect x={PITCH.x} y={PITCH.y + PITCH.h * 0.25} width={56} height={PITCH.h * 0.5} />
        <rect x={PITCH.x + PITCH.w - 56} y={PITCH.y + PITCH.h * 0.25} width={56} height={PITCH.h * 0.5} />
      </g>
      {MAGNETS.map((g, i) => (
        <circle key={i} cx={g.at.x} cy={g.at.y} r={13} fill={g.c} stroke="#0002" strokeWidth={2} />
      ))}
      {/* the arrow, then the smear it leaves */}
      {draw > 0 && (
        <g opacity={1 - rub}>
          <polyline points={runPoints(draw)} stroke="#1b1e24" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {draw >= 1 && <path d={`M${hp(-1).x} ${hp(-1).y} L${head.x} ${head.y} L${hp(1).x} ${hp(1).y}`} stroke="#1b1e24" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      )}
      {rub > 0 && <polyline points={runPoints(1)} stroke="#8d918c" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.45 * rub} />}
      {magnet > 0 && <circle cx={m.x} cy={m.y} r={13} fill="#c84a3a" stroke="#0002" strokeWidth={2} />}
      {/* the marker tray */}
      <rect x={BOARD.x + 160} y={BOARD.y + BOARD.h + 10} width={240} height={10} rx={3} fill="#9aa09a" />
    </g>
  )
}

// ---------------- The laptop on the bench ----------------

/** The laptop's screen in room space (16:9), angled so both the camera and the players can see it. */
export const LAP = { x: 800, y: 590, w: 260, h: 146 }

/** `open` 1 is open, 0 shut. `children` is the screen picture, drawn in a 640x360 box. `stand` shows the low bench. */
export const BenchLaptop = ({ open, children, stand = true }: { open: number; children?: ReactNode; stand?: boolean }) => {
  const h = LAP.h * open
  const top = LAP.y + LAP.h - h
  return (
    <g>
      {stand && (
        <g>
          <rect x={740} y={760} width={380} height={22} rx={4} fill="#7a5a3c" />
          <rect x={760} y={782} width={16} height={50} fill="#4a3828" />
          <rect x={1084} y={782} width={16} height={50} fill="#4a3828" />
        </g>
      )}
      {/* the base, seen from the front */}
      <path d={`M${LAP.x - 20} ${LAP.y + LAP.h + 8} L${LAP.x + LAP.w + 20} ${LAP.y + LAP.h + 8} L${LAP.x + LAP.w + 40} 762 L${LAP.x - 40} 762 Z`} fill="#3b404b" />
      {open > 0.02 && (
        <g>
          <rect x={LAP.x - 8} y={top - 8} width={LAP.w + 16} height={h + 16} rx={6} fill="#15181e" />
          <clipPath id="lapScreen">
            <rect x={LAP.x} y={top} width={LAP.w} height={h} />
          </clipPath>
          <rect x={LAP.x} y={top} width={LAP.w} height={h} fill="#000" />
          {open > 0.9 && (
            <g clipPath="url(#lapScreen)">
              <g transform={`translate(${LAP.x} ${top}) scale(${LAP.w / 640} ${h / 356})`}>{children}</g>
            </g>
          )}
        </g>
      )}
    </g>
  )
}

// ---------------- The coach, standing ----------------

/**
 * The coach, full length, in his cap and training top. `x` is where he stands, `facing` 1 looks right (toward the
 * players), -1 left (toward the whiteboard). `hand` puts his near hand on a point in room space (the marker, the
 * laptop); without it, it hangs by his side. `slump` drops his shoulders and head; `talk` opens his mouth.
 */
export const Coach = ({ x, facing, hand = null, slump = 0, talk = 0, marker = false }: { x: number; facing: 1 | -1; hand?: Pt | null; slump?: number; talk?: number; marker?: boolean }) => {
  const y = FLOOR_Y + 150
  const local = hand ? { x: (hand.x - x) * facing, y: hand.y - y } : { x: 26, y: -228 }
  const shoulder = { x: 18, y: -392 + slump * 10 }
  const headY = -452 + slump * 18
  const tilt = slump * 10
  return (
    <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
      {/* far arm, hanging behind */}
      <path d={`M-24 ${-388 + slump * 10} Q-50 -320 -40 -232`} stroke={COACH.topDark} strokeWidth={34} strokeLinecap="round" fill="none" />
      {/* legs and shoes */}
      <rect x={-34} y={-210} width={32} height={210} rx={12} fill={COACH.pants} />
      <rect x={4} y={-210} width={32} height={210} rx={12} fill={COACH.pants} />
      <path d="M-40 -4 Q-40 -18 -18 -18 L4 -18 L8 4 Z" fill={COACH.shoe} />
      <path d="M2 -4 Q2 -18 24 -18 L46 -18 L52 4 Z" fill={COACH.shoe} />
      {/* the training top, with orange trim and a zip */}
      <path d={`M-58 -200 Q-64 ${-380 + slump * 10} 0 ${-404 + slump * 12} Q64 ${-380 + slump * 10} 58 -200 Z`} fill={COACH.top} />
      <path d={`M-48 ${-372 + slump * 10} Q0 ${-404 + slump * 12} 48 ${-372 + slump * 10}`} stroke={COACH.trim} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M6 ${-392 + slump * 12} L6 -204`} stroke={COACH.topDark} strokeWidth={4} />
      <rect x={-58} y={-212} width={116} height={14} rx={5} fill={COACH.topDark} />
      {/* whistle on its lanyard */}
      <path d={`M-14 ${-398 + slump * 12} Q-8 -330 12 -318 M24 ${-398 + slump * 12} Q24 -336 12 -318`} stroke={COACH.trim} strokeWidth={3} fill="none" />
      <rect x={2} y={-318} width={22} height={12} rx={5} fill="#c9d1d6" />
      {/* neck and head, in profile toward `facing` */}
      <g transform={`rotate(${tilt} 6 ${headY + 40})`}>
        <rect x={-8} y={headY + 20} width={28} height={36} rx={9} fill={COACH.skinShade} />
        <ellipse cx={6} cy={headY} rx={42} ry={48} fill={COACH.skin} />
        <path d={`M-36 ${headY - 6} Q-40 ${headY + 30} -20 ${headY + 34} L-28 ${headY} Z`} fill={COACH.hair} />
        <ellipse cx={-10} cy={headY + 4} rx={8} ry={12} fill={COACH.skinShade} />
        {/* cap, brim forward */}
        <path d={`M-38 ${headY - 14} Q-36 ${headY - 64} 8 ${headY - 64} Q50 ${headY - 62} 48 ${headY - 14} Z`} fill={COACH.cap} />
        <path d={`M-38 ${headY - 16} L48 ${headY - 16}`} stroke={COACH.trim} strokeWidth={5} />
        <path d={`M40 ${headY - 20} Q76 ${headY - 22} 90 ${headY - 10} Q70 ${headY - 6} 40 ${headY - 10} Z`} fill={COACH.cap} />
        <ellipse cx={28} cy={headY + 2} rx={4.5} ry={6} fill="#1d1d1d" />
        <path d={`M20 ${headY - 10} l14 -1`} stroke={COACH.hair} strokeWidth={3.5} strokeLinecap="round" />
        <path d={`M44 ${headY + 4} q8 8 0 14`} stroke={COACH.skinShade} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <ellipse cx={34} cy={headY + 28} rx={9} ry={2 + 6 * talk} fill="#5a2a22" />
      </g>
      {/* near arm, to the hand */}
      <path d={armPath(shoulder, local, 118)} stroke={COACH.top} strokeWidth={32} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={local.x} cy={local.y} r={15} fill={COACH.skin} />
      {marker && <rect x={local.x - 4} y={local.y - 30} width={9} height={30} rx={3} fill="#1b1e24" transform={`rotate(-30 ${local.x} ${local.y})`} />}
    </g>
  )
}

// ---------------- The players ----------------

export type PlayerPose = {
  /** -1 looks up (the whiteboard), 1 looks down (the laptop), 0 straight at the coach. */
  look?: number
  /** Head down, bored. */
  droop?: number
  /** Shoulders up, palms out. */
  shrug?: number
  /** Looking at a phone in his lap. */
  phone?: number
  /** Leaning in, toward the screen. */
  lean?: number
  /** Pointing at the screen. */
  point?: number
  /** A nod (head offset). */
  nod?: number
}

export const SEATS = [1230, 1380, 1530, 1680, 1830]

/** A player sitting on the bench, facing left. */
export const SeatedPlayer = ({ x, n, pose, target = { x: 700, y: 380 } }: { x: number; n: number; pose: PlayerPose; target?: Pt }) => {
  const { look = 0, droop = 0, shrug = 0, phone = 0, lean = 0, point = 0, nod = 0 } = pose
  const skin = SQUAD.skins[n % SQUAD.skins.length]
  const seat = 712
  const torsoRot = -lean * 12 + droop * 6
  const headRot = look * 14 + droop * 26 + nod * 10
  const sh = -shrug * 14
  const shoulder = { x: -6, y: seat - 170 + sh }
  const handRest = { x: -70, y: seat - 20 }
  const phoneHand = { x: -60, y: seat - 70 }
  const shrugHand = { x: -78, y: seat - 110 }
  const toTarget = { x: target.x - x, y: target.y }
  const pd = Math.hypot(toTarget.x - shoulder.x, toTarget.y - shoulder.y)
  const pointHand = { x: shoulder.x + ((toTarget.x - shoulder.x) / pd) * 150, y: shoulder.y + ((toTarget.y - shoulder.y) / pd) * 150 }
  const blend = (a: Pt, b: Pt, t: number) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) })
  let hand = blend(handRest, phoneHand, phone)
  hand = blend(hand, shrugHand, shrug)
  hand = blend(hand, pointHand, point)
  return (
    <g transform={`translate(${x} 0)`}>
      {/* legs: thighs forward along the bench, shins down */}
      <path d={`M-10 ${seat - 10} L-92 ${seat - 4} L-96 ${FLOOR_Y + 20}`} stroke={SQUAD.shorts} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M-92 ${seat + 4} L-96 ${FLOOR_Y + 20}`} stroke={skin} strokeWidth={26} strokeLinecap="round" />
      <ellipse cx={-110} cy={FLOOR_Y + 26} rx={26} ry={10} fill="#e9e6dc" />
      <g transform={`rotate(${torsoRot} 0 ${seat})`}>
        {/* far arm */}
        <path d={`M4 ${seat - 160 + sh} Q20 ${seat - 90} -40 ${seat - 30}`} stroke={SQUAD.bibDark} strokeWidth={24} strokeLinecap="round" fill="none" />
        {/* torso in a bib */}
        <path d={`M-44 ${seat} Q-52 ${seat - 150 + sh} -4 ${seat - 182 + sh} Q44 ${seat - 160 + sh} 40 ${seat} Z`} fill={SQUAD.bib} />
        <rect x={-14} y={seat - 150} width={28} height={30} rx={4} fill="#ffffff" opacity={0.5} />
        {/* head */}
        <g transform={`rotate(${headRot} -6 ${seat - 186 + sh})`}>
          <rect x={-18} y={seat - 206 + sh} width={24} height={28} rx={8} fill={skin} />
          <ellipse cx={-10} cy={seat - 236 + sh} rx={32} ry={36} fill={skin} />
          <path d={`M-40 ${seat - 244 + sh} Q-38 ${seat - 278 + sh} -8 ${seat - 274 + sh} Q22 ${seat - 270 + sh} 22 ${seat - 240 + sh} Q2 ${seat - 258 + sh} -40 ${seat - 244 + sh} Z`} fill="#22201e" />
          <ellipse cx={-30} cy={seat - 236 + sh} rx={4} ry={5} fill="#1d1d1d" />
          <path d={`M-40 ${seat - 222 + sh} q6 4 12 0`} stroke="#6b3a2c" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </g>
        {/* near arm */}
        <path d={armPath(shoulder, hand, 82)} stroke={SQUAD.bib} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={hand.x} cy={hand.y} r={11} fill={skin} />
        {phone > 0 && (
          <g opacity={phone}>
            <rect x={hand.x - 14} y={hand.y - 22} width={18} height={30} rx={3} fill="#111" />
            <rect x={hand.x - 12} y={hand.y - 20} width={14} height={24} rx={2} fill="#8fd0ff" />
            <ellipse cx={hand.x - 10} cy={hand.y - 40} rx={34} ry={26} fill="#8fd0ff" opacity={0.15} />
          </g>
        )}
      </g>
    </g>
  )
}
