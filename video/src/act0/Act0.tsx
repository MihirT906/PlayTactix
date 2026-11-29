// Act 0: Cold open. "Introducing Tapp'd", a preview of it on a real goal, "The new way to break down a match.", then
// "You've seen the pros do it. But ever thought about what it takes?" as the living room fades up. Then how three
// people break down a play today, each ending on its limit:
//  the fan: a pundit on TV, and the control room behind the picture ("A TV breakdown needs a crew.")
//  the creator: an arrow drawn in a video editor, left pointing at nothing by a camera cut ("A video editor isn't
//    made for tactics.")
//  the coach: scrubbing for the run, then a whiteboard that doesn't match the video ("A whiteboard can't play the
//    match.")
// Then straight on to Act 2.
import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { hump, progress } from '../anim'
import { Introducing } from '../opening/Introducing'
import { CARD_FONT } from '../TitleCard'
import { Football } from './channels/Football'
import { Soccer } from './channels/Soccer'
import { RoomBack, RoomDefs, TV_H, TV_W, Tv, Viewer } from './LivingRoom'
import { Creator } from './Creator'
import { LockerShots } from './LockerShots'
import { ControlRoom, HOLD_C } from './ControlRoom'
import {
  BUT_AT,
  CONTROL,
  CREATOR,
  L0,
  OPENING,
  PROS,
  PROS_LINE,
  OSD_FRAMES,
  PRESSES,
  PUSH,
  ROLL_FRAMES,
  ROOM_IN,
  STATIC_FRAMES,
  camera,
  channelAt,
} from './timeline'

type ChannelArt = { Picture: (props: { c: number }) => React.ReactNode; Ink: (props: { c: number }) => React.ReactNode; glow: string }
const ART: Record<number, ChannelArt> = {
  4: { ...Football, glow: '#9fc09a' },
  9: { ...Soccer, glow: '#8fbf8a' },
}
const STATIC_GLOW = '#9aa6b8'

const ScreenDefs = ({ f }: { f: number }) => (
  <defs>
    <filter id="washout" filterUnits="userSpaceOnUse" x={0} y={0} width={TV_W} height={TV_H} colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="0.5" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="0.8" intercept="0.1" />
        <feFuncG type="linear" slope="0.8" intercept="0.1" />
        <feFuncB type="linear" slope="0.8" intercept="0.11" />
      </feComponentTransfer>
    </filter>
    <filter id="static" filterUnits="userSpaceOnUse" x={0} y={0} width={TV_W} height={TV_H} colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.55 0.9" numOctaves={2} seed={f} />
      <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="2.2" intercept="-0.55" />
        <feFuncG type="linear" slope="2.2" intercept="-0.55" />
        <feFuncB type="linear" slope="2.2" intercept="-0.52" />
      </feComponentTransfer>
    </filter>
    <pattern id="scanlines" width={8} height={6} patternUnits="userSpaceOnUse">
      <rect width={8} height={2} fill="#000" opacity={0.18} />
    </pattern>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.45" />
    </radialGradient>
  </defs>
)

const Static = () => <rect width={TV_W} height={TV_H} filter="url(#static)" />

/** What's on the screen, in TV space. */
const Screen = ({ f }: { f: number }) => {
  const ch = channelAt(f)
  const art = ch ? ART[ch.num] : undefined
  const c = ch ? f - ch.start : 0
  // The pundit reaches in and presses a disc, and holds there: the drag happens in the control room.
  const cc = Math.min(c, HOLD_C)
  // After the static, the picture rolls down into place.
  const roll = ch ? 1 - progress(c, STATIC_FRAMES, STATIC_FRAMES + ROLL_FRAMES) : 0

  // As the camera pushes through the screen, the scanlines and vignette fall away.
  const through = progress(f, PUSH.to - 10, PUSH.to)

  return (
    <g>
      <ScreenDefs f={f} />
      <g>
        {art && (!ch || c >= STATIC_FRAMES) ? (
          <g transform={`translate(0 ${-TV_H * 0.35 * roll})`}>
            <g filter="url(#washout)">
              <art.Picture c={cc} />
            </g>
            <art.Ink c={cc} />
            {roll > 0 && <rect y={TV_H * (1 - 0.35 * roll)} width={TV_W} height={TV_H} fill="#0c0d10" />}
          </g>
        ) : (
          <Static />
        )}
        {ch && c < OSD_FRAMES && (
          <text
            x={TV_W - 60}
            y={96}
            fontFamily="Menlo, monospace"
            fontSize={68}
            fontWeight={700}
            fill="#6ef08a"
            textAnchor="end"
            stroke="#0b2a12"
            strokeWidth={4}
            paintOrder="stroke"
          >
            {`CH ${String(ch.num).padStart(2, '0')}`}
          </text>
        )}
        <rect width={TV_W} height={TV_H} fill="url(#scanlines)" opacity={1 - through} />
        <rect width={TV_W} height={TV_H} fill="url(#vignette)" opacity={1 - through} />
      </g>
    </g>
  )
}

/** "You've seen the pros do it.", centred, over the living room as it fades up, then "But ever thought about what it takes?" under it. */
const ProsLine = ({ f }: { f: number }) => {
  const out = 1 - progress(f, PROS.to - 10, PROS.to)
  const v = progress(f, PROS.from + 4, PROS.from + 16) * out
  const b = progress(f, BUT_AT, BUT_AT + 10) * out
  if (v <= 0) return null
  return (
    <g fontFamily={CARD_FONT} fontSize={80} fontWeight={700} textAnchor="middle">
      <rect width={1920} height={1080} fill="#000" opacity={0.35 * v} />
      <text x={960} y={505} opacity={v} transform={`translate(0 ${(1 - v) * 10})`} fill="#f4f1ea">
        {PROS_LINE.text}
      </text>
      <text x={960} y={615} opacity={b} transform={`translate(0 ${(1 - b) * 10})`}>
        <tspan fill="#f4f1ea">{PROS_LINE.but.lead} </tspan>
        <tspan fill="#fe7f2d">{PROS_LINE.but.accent}</tspan>
      </text>
    </g>
  )
}

/** The fan's scene: the couch, CH 9, and the push into the TV. */
const LivingRoomShot = ({ f }: { f: number }) => {
  const cam = camera(f)
  const ch = channelAt(f)
  const glowColor = (ch && ART[ch.num]?.glow) || STATIC_GLOW
  const press = Math.max(...PRESSES.map((p) => hump(f, p, p + 1, p + 3, p + 5)))
  const led = Math.max(...PRESSES.map((p) => hump(f, p, p + 1, p + 2, p + 4)))
  // Black until the opening has been read, then the room fades up under the pros line.
  const dark = 1 - progress(f, ROOM_IN.from, ROOM_IN.to)
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <RoomDefs glowColor={glowColor} />
      <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
        <RoomBack glow={1} />
        <Tv>
          <Screen f={f} />
        </Tv>
        <Viewer rim={glowColor} press={press} led={led} />
      </g>
      {dark > 0 && <rect width={1920} height={1080} fill="#000" opacity={dark} />}
      <ProsLine f={f} />
    </svg>
  )
}

export const Act0 = () => {
  const f = useCurrentFrame()
  // The control room takes over as the camera fills the frame with the TV: the same picture, now the program monitor.
  const control = progress(f, CONTROL.from - 3, CONTROL.from + 3)
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {f < OPENING.to && <Introducing f={f} />}
      {f >= OPENING.to - 2 && f < CONTROL.from + 3 && <LivingRoomShot f={f} />}
      {f >= CONTROL.from - 3 && f < CONTROL.to && (
        <AbsoluteFill style={{ opacity: control }}>
          <ControlRoom s={f - CONTROL.from} />
        </AbsoluteFill>
      )}
      {f >= CREATOR.from && f < CREATOR.to && <Creator s={f - CREATOR.from} />}
      {f >= L0 && <LockerShots k={f - L0} />}
    </AbsoluteFill>
  )
}
