// Act 0, the creator's scene: a tactics channel's editing desk. In a video editor (made up, no real product), the
// creator draws an arrow along Arzani's run on the paused broadcast, presses play, and the broadcast cuts to a
// close-up of Fornaroli: the arrow stays where it was drawn, pointing at nothing. "A video editor isn't made for
// tactics." `s` is frames since the scene began. The broadcast is the real move (Victory's counter), from the
// tracking data.
import { type Pt, clamp01, lerp, lerpPt, linear, progress } from '../anim'
import { Cursor } from '../act3/Ui'
import { BH, BW, Broadcast, broadcastPoint } from '../match/Broadcast'
import { V, VF, VIC } from '../match/games'
import { SceneCaption } from '../TitleCard'

export const CREATOR_LEN = 152

const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif'
const PAUSED_AT = VF.drawAt // 36:48, Fornaroli carrying it, Arzani starting his run in behind
const DRAW = [10, 40] as const
const ARROW_CLIP = [42, 50] as const
const PLAY = 58
const CUT = 84 // the broadcast cuts in close on Fornaroli
const CAPTION_AT = 110

// The monitor and the editor's layout, in screen space.
const MON = { x: 110, y: 40, w: 1700, h: 900 }
const SCR = { x: MON.x + 22, y: MON.y + 22, w: MON.w - 44, h: MON.h - 44 }
const PREVIEW = { x: SCR.x + 300, y: SCR.y + 96, w: 1000, h: (1000 * BH) / BW }
const TL = { x: SCR.x + 300, y: PREVIEW.y + PREVIEW.h + 34, w: 1000, rows: 3, row: 40 }

const df = (s: number) => (s < PLAY ? PAUSED_AT : PAUSED_AT + ((s - PLAY) * 10) / 30)

// The arrow, laid over the preview where Arzani is about to run, as seen from the paused frame's camera.
const RUN: Pt[] = Array.from({ length: 9 }, (_, i) => VIC.playerPos(V.ARZANI, PAUSED_AT + ((VF.receive - PAUSED_AT) * i) / 8))
const toPreview = (p: { x: number; y: number }): Pt => ({ x: PREVIEW.x + (p.x / BW) * PREVIEW.w, y: PREVIEW.y + (p.y / BH) * PREVIEW.h })
const ARROW: Pt[] = RUN.map((p) => toPreview(broadcastPoint(PAUSED_AT, p)))
const arrowAt = (t: number): Pt => {
  const u = clamp01(t) * (ARROW.length - 1)
  const i = Math.min(ARROW.length - 2, Math.floor(u))
  return lerpPt(ARROW[i], ARROW[i + 1], u - i)
}

const Panel = ({ x, y, w, h, title }: { x: number; y: number; w: number; h: number; title: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#1d1f24" />
    <text x={x + 16} y={y + 26} fontFamily={SANS} fontSize={15} fontWeight={700} fill="#8b9099" letterSpacing={1.5}>
      {title}
    </text>
  </g>
)

export const Creator = ({ s }: { s: number }) => {
  const d = df(s)
  const zoom = s >= CUT ? 1 : 0
  const draw = progress(s, ...DRAW, linear)
  const playing = s >= PLAY
  const cursor: Pt =
    s < DRAW[0] ? lerpPt({ x: 1500, y: 700 }, ARROW[0], progress(s, 0, DRAW[0] - 2)) : s < DRAW[1] + 2 ? arrowAt(draw) : s < PLAY ? lerpPt(ARROW[ARROW.length - 1], { x: SCR.x + 344, y: TL.y - 16 }, progress(s, DRAW[1] + 4, PLAY - 4)) : { x: SCR.x + 344, y: TL.y - 16 }
  const head = ARROW[ARROW.length - 1]
  const back = ARROW[ARROW.length - 2]
  const ang = Math.atan2(head.y - back.y, head.x - back.x)
  const hp = (k: number) => ({ x: head.x - 30 * Math.cos(ang) - k * 18 * Math.sin(ang), y: head.y - 30 * Math.sin(ang) + k * 18 * Math.cos(ang) })
  const playhead = TL.x + lerp(0.31, 0.62, clamp01((d - PAUSED_AT) / 60)) * TL.w
  const pts = ARROW.slice(0, Math.max(2, Math.ceil(draw * (ARROW.length - 1)) + 1))
  pts[pts.length - 1] = arrowAt(draw)

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      {/* the desk at night, lit by the monitor and a ring light off to the side */}
      <rect width={1920} height={1080} fill="#16181d" />
      <ellipse cx={1880} cy={160} rx={260} ry={260} fill="#fff4dc" opacity={0.06} />
      <rect y={960} width={1920} height={120} fill="#2a2420" />
      <rect x={MON.x} y={MON.y} width={MON.w} height={MON.h} rx={18} fill="#0b0c0f" />
      <rect x={MON.x + MON.w / 2 - 60} y={MON.y + MON.h} width={120} height={30} fill="#0b0c0f" />

      {/* the editor */}
      <rect x={SCR.x} y={SCR.y} width={SCR.w} height={SCR.h} fill="#26282e" />
      <rect x={SCR.x} y={SCR.y} width={SCR.w} height={40} fill="#1a1b1f" />
      {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
        <circle key={c} cx={SCR.x + 22 + i * 22} cy={SCR.y + 20} r={7} fill={c} />
      ))}
      <text x={SCR.x + SCR.w / 2} y={SCR.y + 26} fontFamily={SANS} fontSize={17} fill="#c9ccd3" textAnchor="middle">
        Tactics Tuesday – ep. 12 – Edit
      </text>
      {/* tools: pointer, pen (in use), text, shapes */}
      {['↖', '✎', 'T', '▭'].map((t, i) => (
        <g key={t}>
          <rect x={PREVIEW.x + i * 48} y={SCR.y + 50} width={40} height={36} rx={6} fill={i === 1 ? '#3d6df0' : '#33363d'} />
          <text x={PREVIEW.x + i * 48 + 20} y={SCR.y + 75} fontFamily={SANS} fontSize={20} fill="#e8e9ec" textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <Panel x={SCR.x + 12} y={SCR.y + 52} w={272} h={SCR.h - 64} title="MEDIA" />
      {['match_full.mp4', 'intro.mp4', 'theme.mp3', 'thumbnail.png'].map((n, i) => (
        <g key={n}>
          <rect x={SCR.x + 28} y={SCR.y + 96 + i * 92} width={110} height={62} rx={4} fill={i === 0 ? '#3f6b46' : '#3a3d45'} />
          <text x={SCR.x + 150} y={SCR.y + 132 + i * 92} fontFamily={SANS} fontSize={15} fill="#c9ccd3">
            {n}
          </text>
        </g>
      ))}
      <Panel x={PREVIEW.x + PREVIEW.w + 16} y={SCR.y + 52} w={SCR.x + SCR.w - (PREVIEW.x + PREVIEW.w + 28)} h={SCR.h - 64} title="SHAPE" />
      {draw > 0 &&
        ['Arrow 1', 'Stroke  #f4e23c', 'Width  6 px', 'Position  fixed'].map((t, i) => (
          <text key={t} x={PREVIEW.x + PREVIEW.w + 32} y={SCR.y + 110 + i * 34} fontFamily={SANS} fontSize={16} fill={i === 0 ? '#fff' : '#9aa0aa'}>
            {t}
          </text>
        ))}

      {/* the preview: the match, and the arrow on top of it */}
      <clipPath id="crPreview">
        <rect x={PREVIEW.x} y={PREVIEW.y} width={PREVIEW.w} height={PREVIEW.h} />
      </clipPath>
      <g clipPath="url(#crPreview)">
        <g transform={`translate(${PREVIEW.x} ${PREVIEW.y}) scale(${PREVIEW.w / BW})`}>
          <Broadcast df={d} zoomOn={zoom > 0 ? V.FORNAROLI : null} zoom={zoom} />
        </g>
        {draw > 0 && (
          <g fill="none" stroke="#f4e23c" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            <polyline points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} />
            {draw >= 1 && <path d={`M${hp(-1).x} ${hp(-1).y} L${head.x} ${head.y} L${hp(1).x} ${hp(1).y}`} />}
          </g>
        )}
      </g>

      {/* the timeline: the arrow on its own track over the match, which doesn't know where Risdon is */}
      <rect x={SCR.x + 12} y={TL.y - 30} width={SCR.w - 24} height={SCR.y + SCR.h - TL.y + 18} fill="#1d1f24" />
      <g transform={`translate(${SCR.x + 344} ${TL.y - 16})`}>
        <circle r={14} fill={playing ? '#3d6df0' : '#33363d'} />
        {playing ? <path d="M-4 -6 v12 M4 -6 v12" stroke="#fff" strokeWidth={3} strokeLinecap="round" /> : <path d="M-4 -7 L7 0 L-4 7 Z" fill="#fff" />}
      </g>
      {['V2', 'V1', 'A1'].map((r, i) => (
        <text key={r} x={TL.x - 40} y={TL.y + 30 + i * TL.row} fontFamily={SANS} fontSize={15} fontWeight={700} fill="#8b9099">
          {r}
        </text>
      ))}
      {progress(s, ...ARROW_CLIP) > 0 && (
        <g opacity={progress(s, ...ARROW_CLIP)}>
          <rect x={TL.x + 0.31 * TL.w} y={TL.y + 8} width={0.4 * TL.w} height={30} rx={4} fill="#c98a1e" />
          <text x={TL.x + 0.31 * TL.w + 10} y={TL.y + 28} fontFamily={SANS} fontSize={14} fontWeight={700} fill="#fff">
            Arrow 1
          </text>
        </g>
      )}
      <rect x={TL.x} y={TL.y + 8 + TL.row} width={TL.w} height={30} rx={4} fill="#3d6df0" />
      <text x={TL.x + 10} y={TL.y + 28 + TL.row} fontFamily={SANS} fontSize={14} fontWeight={700} fill="#fff">
        match_full.mp4
      </text>
      <rect x={TL.x} y={TL.y + 8 + 2 * TL.row} width={TL.w} height={30} rx={4} fill="#2f8f6a" opacity={0.7} />
      <rect x={playhead - 1.5} y={TL.y - 4} width={3} height={TL.rows * TL.row + 10} fill="#ff4d3d" />

      {/* the creator's mic on its arm, in the foreground */}
      <path d="M-20 120 L240 300 L300 520" stroke="#0a0b0d" strokeWidth={16} fill="none" strokeLinecap="round" />
      <rect x={262} y={500} width={78} height={170} rx={38} fill="#0a0b0d" />
      <rect x={272} y={512} width={58} height={110} rx={28} fill="#1c1e23" />

      <Cursor x={cursor.x} y={cursor.y} opacity={s < CAPTION_AT ? 1 : 0} down={s >= DRAW[0] && s < DRAW[1]} clicks={[(s - PLAY) / 10]} />
      <SceneCaption f={s} at={CAPTION_AT} to={CREATOR_LEN} lead="A video editor" accent="isn't made for tactics." />
    </svg>
  )
}
