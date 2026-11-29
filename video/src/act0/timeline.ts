// Act 0 frame plan (30 fps). Scenes match video/script.md.
import { track } from '../anim'
import { INTRODUCING_LEN } from '../opening/Introducing'
import { CONTROL_LEN } from './ControlRoom'
import { CREATOR_LEN } from './Creator'

/** A line of text on screen from frame `from` to `to`. */
export type Caption = { from: number; to: number; text: string }

// The opening: "Introducing Tapp'd", a preview of it on a real goal, "The new way to break down a match."
export const OPENING = { from: 0, to: INTRODUCING_LEN }
// "You've seen the pros do it." in the centre, with the living room fading up behind it, then under it "But ever
// thought about what it takes?" (the control room answers it).
export const PROS = { from: OPENING.to - 4, to: OPENING.to + 98 }
export const BUT_AT = PROS.from + 28
export const ROOM_IN = { from: OPENING.to + 6, to: OPENING.to + 30 }

const T0 = PROS.to - 10 // the remote comes up as the line fades

export type Channel = { num: number; start: number }

// The fan's channel: the switch happens on `start`; the thumb presses a few frames before.
export const CHANNELS: Channel[] = [
  { num: 9, start: T0 + 10 }, // soccer tactics board
]
export const PRESS_LEAD = 3
export const PRESSES = CHANNELS.map((c) => c.start - PRESS_LEAD)

// The pundit reaches in and presses a disc, then the camera pushes through the TV to the control room.
export const PUSH = { from: CHANNELS[0].start + 22, to: CHANNELS[0].start + 42 }
export const CONTROL = { from: PUSH.to, to: PUSH.to + CONTROL_LEN }

// The creator's scene: "A video editor isn't made for tactics."
export const CREATOR = { from: CONTROL.to, to: CONTROL.to + CREATOR_LEN }

// The coach's scene, one continuous shot, in frames from L0: "A whiteboard can't play the match."
export const L0 = CREATOR.to
export const LOCKER = {
  establish: [0, 20] as const,
  pushIn: [20, 38] as const, // the camera moves in to the laptop
  rewind: [38, 88] as const, // the scrub
  pullOut: [88, 106] as const, // and back out to the room
  board: [106, 170] as const, // he draws the run; the caption comes in as he finishes
}
export const LOCKER_END = L0 + LOCKER.board[1]

// Straight on to Act 2.
export const ACT0_DURATION = LOCKER_END

/** The channel on screen at frame f, or null before the first switch. */
export function channelAt(f: number): Channel | null {
  if (f < CHANNELS[0].start) return null
  let current = CHANNELS[0]
  for (const c of CHANNELS) if (f >= c.start) current = c
  return current
}

// How long the static and the picture roll last after each switch.
export const STATIC_FRAMES = 3
export const ROLL_FRAMES = 3
export const OSD_FRAMES = 30

// Camera: a slow push-in on the TV, then straight into the screen until it fills the frame.
const TV_CENTRE = { x: 960, y: 401 }
const FILL = 1920 / 1000
export function camera(f: number) {
  return {
    cx: track(f, [[ROOM_IN.from, 960], [PUSH.from, 960], [PUSH.to, TV_CENTRE.x]]),
    cy: track(f, [[ROOM_IN.from, 540], [PUSH.from, 505], [PUSH.to, TV_CENTRE.y]]),
    z: track(f, [[ROOM_IN.from, 1], [PUSH.from, 1.08], [PUSH.to, FILL]]),
  }
}

export const PROS_LINE = { text: "You've seen the pros do it.", but: { lead: 'But ever thought about', accent: 'what it takes?' } }
