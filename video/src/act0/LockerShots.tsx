// Act 0, the coach's scene: the locker room, one continuous shot. `k` is frames since it began.
//  The room: the coach between the laptop and the whiteboard, five players on the bench.
//  In to the laptop: the camera pushes in until its video player fills the frame. He scrubs for the run: past it
//  (36:54, Arzani already by the byline), back too far (36:40, the corner), forward again, and it lands a second late
//  (36:46.5).
//  Back out to the room: he draws Arzani's run on the whiteboard and slides a magnet into the gap, the players
//  watching. "A whiteboard can't play the match." fades in as he finishes the arrow, and the scene ends there.
// The video on the laptop is the real match (Victory's counter), drawn from the tracking data.
import { type Key, type Pt, lerp, lerpPt, linear, progress, track } from '../anim'
import { Broadcast } from '../match/Broadcast'
import { VIC } from '../match/games'
import {
  BenchLaptop,
  Coach,
  LAP,
  MAGNET_FROM,
  MAGNET_TO,
  type PlayerPose,
  Room,
  RoomDefs,
  SEATS,
  SeatedPlayer,
  Whiteboard,
  markerTip,
} from '../locker/LockerRoom'
import { SceneCaption } from '../TitleCard'
import { LOCKER } from './timeline'

const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif'

// ---------------- The camera ----------------

const LAP_CENTRE = { x: LAP.x + LAP.w / 2, y: LAP.y + LAP.h / 2 }
const LAP_Z = (1920 / LAP.w) * 0.94
const CAM: Key<[number, number, number]>[] = [
  [LOCKER.pushIn[0], [960, 540, 1]],
  [LOCKER.pushIn[1], [LAP_CENTRE.x, LAP_CENTRE.y, LAP_Z]],
  [LOCKER.pullOut[0], [LAP_CENTRE.x, LAP_CENTRE.y, LAP_Z]],
  [LOCKER.pullOut[1], [960, 540, 1]],
]
function camera(k: number) {
  const pick = (i: number) => CAM.map(([f, v]) => [f, v[i]] as const)
  // Zoom in log space so the move feels even.
  const lz = track(k, CAM.map(([f, v]) => [f, Math.log(v[2])] as const))
  return { cx: track(k, pick(0)), cy: track(k, pick(1)), z: Math.exp(lz) }
}

// ---------------- The video player on the laptop (drawn in its 640x356 screen space) ----------------

const at = (m: number, s: number) => m * 60 + s
// The scrub, as match-clock seconds keyed on frames since the rewind began. Holds are where he lets the picture sit.
const SCRUB: Key[] = [
  [0, at(36, 58)],
  [4, at(36, 58)],
  [14, at(36, 54)], // past it: Arzani is already by the byline
  [18, at(36, 54)],
  [28, at(36, 40)], // back too far: the corner
  [32, at(36, 40)],
  [42, at(36, 46.5)], // forward again; it lands a second late
]
const RELEASE = 44
const MATCH_LEN = 96 * 60 + 45
const P = { track0: 70, track1: 470, y: 330 }
const knobX = (c: number) => P.track0 + (c / MATCH_LEN) * (P.track1 - P.track0)
const fmt = (c: number) => `${Math.floor(c / 60)}:${String(Math.floor(c % 60)).padStart(2, '0')}`
const frameOfClock = (c: number) => VIC.frameAt(0, c)

// Frames within the whiteboard part (w).
const B = LOCKER.board[0]
const DRAW = [4, 26] as const
const MAGNET = [28, 35] as const
const CAPTION_AT = 20 // the caption fades in as he finishes the arrow
const PAUSED = at(36, 46.5)

/** What the laptop shows at frame k: the clock, whether he's dragging, and the cursor. */
function player(k: number) {
  const j = k - LOCKER.rewind[0]
  if (k < LOCKER.rewind[0]) return { c: at(36, 58), dragging: false, cursor: null as Pt | null }
  if (k < B) {
    const c = j < RELEASE ? track(j, SCRUB) : PAUSED
    const knob = { x: knobX(c), y: P.y }
    const cursor = j < 4 ? lerpPt({ x: 420, y: 200 }, knob, progress(j, 0, 3)) : j < RELEASE ? knob : lerpPt(knob, { x: knob.x + 30, y: knob.y - 60 }, progress(j, RELEASE, RELEASE + 8))
    return { c, dragging: j >= 4 && j < RELEASE, cursor }
  }
  return { c: PAUSED, dragging: false, cursor: null }
}

const VideoPlayer = ({ k }: { k: number }) => {
  const p = player(k)
  const knob = { x: knobX(p.c), y: P.y }
  return (
    <g>
      <Broadcast df={frameOfClock(p.c)} />
      <rect y={300} width={640} height={56} fill="#000" opacity={0.6} />
      {p.dragging ? (
        <path d={`M20 ${P.y - 9} v18 M30 ${P.y - 9} v18`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      ) : (
        <path d={`M18 ${P.y - 10} L36 ${P.y} L18 ${P.y + 10} Z`} fill="#fff" />
      )}
      <rect x={P.track0} y={P.y - 3} width={P.track1 - P.track0} height={6} rx={3} fill="#fff" opacity={0.3} />
      <rect x={P.track0} y={P.y - 3} width={knob.x - P.track0} height={6} rx={3} fill="#e0473a" />
      <circle cx={knob.x} cy={knob.y} r={p.dragging ? 9 : 6} fill="#e0473a" />
      <text x={628} y={P.y + 7} fontFamily={SANS} fontSize={20} fontWeight={600} fill="#fff" textAnchor="end">
        {`${fmt(p.c)} / ${fmt(MATCH_LEN)}`}
      </text>
      {p.dragging && (
        <g transform={`translate(${knob.x} ${P.y - 46})`}>
          <rect x={-46} y={-20} width={92} height={34} rx={6} fill="#000" opacity={0.85} />
          <text y={6} fontFamily={SANS} fontSize={22} fontWeight={700} fill="#fff" textAnchor="middle">
            {fmt(p.c)}
          </text>
        </g>
      )}
      {p.cursor && (
        <g transform={`translate(${p.cursor.x} ${p.cursor.y}) scale(${p.dragging ? 0.62 : 0.7})`}>
          <path d="M0 0 L0 34 L9 26 L15 39 L21 36 L15 24 L27 24 Z" fill="#fff" stroke="#0d1a22" strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      )}
    </g>
  )
}

// ---------------- The room ----------------

function coachAt(k: number): { x: number; facing: 1 | -1; hand: Pt | null; slump: number; marker: boolean } {
  if (k < B) return { x: 640, facing: 1, hand: null, slump: 0.15, marker: false }
  const w = k - B
  const tip = markerTip(progress(w, ...DRAW, linear))
  const magnetAt = lerpPt(MAGNET_FROM, MAGNET_TO, progress(w, ...MAGNET))
  if (w < 2) return { x: 640, facing: 1, hand: null, slump: 0, marker: false }
  if (w < MAGNET[0] - 2) {
    // Walks left along the board as the arrow draws, the marker on the line.
    return { x: lerp(560, 430, progress(w, DRAW[0], DRAW[1])), facing: -1, hand: w < DRAW[0] ? lerpPt({ x: 470, y: 600 }, tip, progress(w, 2, DRAW[0])) : tip, slump: 0, marker: true }
  }
  return { x: 430, facing: -1, hand: magnetAt, slump: 0, marker: false }
}

/** The five players' poses at frame k. */
function posesAt(k: number): PlayerPose[] {
  const w = k - B
  // They look up at the board as he draws.
  const look = -progress(w, 6, 12)
  const bored = k < B ? 0.25 : 0
  return [
    { look, droop: bored * 0.6 },
    { look },
    { look: look * 0.8, droop: bored },
    { look },
    { look, droop: bored * 0.4 },
  ]
}

export const LockerShots = ({ k }: { k: number }) => {
  const w = k - B
  const cam = camera(k)
  const coach = coachAt(k)
  const poses = posesAt(k)
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <RoomDefs />
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        <Room />
        <Whiteboard draw={progress(w, ...DRAW, linear)} magnet={progress(w, ...MAGNET)} />
        {SEATS.map((x, i) => (
          <SeatedPlayer key={i} x={x} n={i} pose={poses[i]} />
        ))}
        <BenchLaptop open={1}>
          <VideoPlayer k={k} />
        </BenchLaptop>
        <Coach {...coach} />
      </g>
      <SceneCaption f={w} at={CAPTION_AT} to={LOCKER.board[1] - LOCKER.board[0]} lead="A whiteboard" accent="can't play the match." />
    </svg>
  )
}
