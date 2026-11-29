// "Show your squad. Show your mates." A straight cut from the app to a split screen on navy, with the line above it:
//  left, the locker room: the squad on the bench watching the clip on the wall TV, the coach beside it;
//  right, the living room: the fan from Act 0 and a friend watching the same clip on the TV.
// Both TVs play the clip just built: the pass to 7's run along the drawn arrow, Pass Probability on the cross, and the
// goal, with the flat back four linked. Then it fades to navy for Act 4.
import type { ReactNode } from 'react'
import { AbsoluteFill } from 'remotion'
import { hump, lerp, progress } from '../anim'
import { RoomBack, RoomDefs as LivingDefs, SCREEN, Tv, Watcher } from '../act0/LivingRoom'
import { MF } from '../match/plays'
import { CARD_FONT } from '../TitleCard'
import { BuiltClip } from './BuiltClip'
import { BenchLaptop, Coach, type PlayerPose, Room, RoomDefs, SEATS, SeatedPlayer, Whiteboard } from '../locker/LockerRoom'

export const PAYOFF_LEN = 168

const LINE_IN = [2, 12] as const
const OUT = [150, 168] as const

/** The locker room's wall TV, in room space (16:9). */
const TV = { x: 520, y: 140, w: 560, h: 315 }
/** The two panels on screen. */
const PANEL = { w: 880, h: 495, y: 320 }
const LEFT = { x: 60, ...PANEL }
const RIGHT = { x: 980, ...PANEL }
const SC = PANEL.w / 1920

/** The clip's frame on both TVs at payoff frame k, at real speed. */
const clipFrameAt = (k: number) => Math.min(MF.buildTo, MF.buildFrom + Math.max(0, k - 6) / 3)

function poses(k: number): PlayerPose[] {
  const lean = progress(k, 30, 54)
  const look = -0.35
  return [
    { look, lean },
    { look, lean, point: hump(k, 110, 122, 166, 178) },
    { look, lean, nod: Math.max(0, Math.sin(((k - 130) / 12) * Math.PI)) * hump(k, 130, 134, 166, 170) },
    { look, lean: lean * 0.8, phone: 1 - progress(k, 66, 80) },
    { look, lean },
  ]
}

/** A panel: a scene drawn at 1920x1080, scaled into its box with rounded corners. */
const Panel = ({ id, box, v, children }: { id: string; box: { x: number; y: number; w: number; h: number }; v: number; children: ReactNode }) => (
  <g opacity={v}>
    <defs>
      <clipPath id={id}>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={20} />
      </clipPath>
    </defs>
    <rect x={box.x - 4} y={box.y + 14} width={box.w + 8} height={box.h} rx={22} fill="#000" opacity={0.35} />
    <g clipPath={`url(#${id})`}>
      <g transform={`translate(${box.x} ${box.y}) scale(${SC})`}>{children}</g>
    </g>
  </g>
)

export const Payoff = ({ k, app }: { k: number; app: ReactNode }) => {
  const panels = 1 - progress(k, ...OUT)
  const line = progress(k, ...LINE_IN) * panels
  // After the goal, the fan turns to his friend.
  const turn = hump(k, 128, 136, 158, 166)
  const df = clipFrameAt(k)

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #233d4d 0%, #0e171e 75%)' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute' }}>
        <RoomDefs />
        <LivingDefs glowColor="#7fa6d6" />
        <Panel id="payLeft" box={LEFT} v={panels}>
          <Room />
          <Whiteboard draw={1} rub={1} x={-330} scale={0.9} />
          <rect x={TV.x - 14} y={TV.y - 14} width={TV.w + 28} height={TV.h + 28} rx={8} fill="#15181e" />
          <BuiltClip id="tvL" rect={TV} df={df} />
          <path d={`M${TV.x + TV.w - 60} ${TV.y + TV.h + 14} Q${TV.x + TV.w - 40} 600 830 742`} stroke="#15181e" strokeWidth={6} fill="none" />
          {SEATS.map((x, i) => (
            <SeatedPlayer key={i} x={x} n={i} pose={poses(k)[i]} target={{ x: TV.x + TV.w / 2, y: TV.y + TV.h / 2 }} />
          ))}
          <BenchLaptop open={1}>
            <g transform={`scale(${640 / 1920} ${356 / 1080})`}>{app}</g>
          </BenchLaptop>
          <Coach x={330} facing={1} />
        </Panel>
        <Panel id="payRight" box={RIGHT} v={panels}>
          <RoomBack glow={1} />
          <Tv>
            <rect width={1600} height={900} fill="#000" />
          </Tv>
          <BuiltClip id="tvR" rect={SCREEN} df={df} />
          <Watcher x={700} rim="#7fa6d6" turn={0.6 * turn} />
          <Watcher x={1240} rim="#7fa6d6" hair="#5a3a22" top="#3e5a4a" topDark="#33493c" turn={-0.4 * turn} />
          <path d="M-40 1080 L-40 990 Q-40 965 0 965 L1920 965 Q1960 965 1960 990 L1960 1080 Z" fill="url(#lrCouch)" />
        </Panel>
        <text x={960} y={225} opacity={line} transform={`translate(0 ${(1 - line) * 10})`} fontFamily={CARD_FONT} fontSize={76} fontWeight={700} textAnchor="middle">
          <tspan fill="#f4f1ea">Show your squad. </tspan>
          <tspan fill="#fe7f2d">Show your mates.</tspan>
        </text>
      </svg>
    </AbsoluteFill>
  )
}
