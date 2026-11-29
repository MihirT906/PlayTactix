// The hero's opening, before the fan's scene:
//  1. "Introducing" and the Tapp'd lockup, on black.
//  2. A preview of Tapp'd on a real goal: Perth's overlap at Brisbane (match 1925299, 68:16–68:25), the same edit as the
//     landing page's story video (../edit/GoalEdit.tsx), with Player Focus and Pass Probability on Risdon.
//  3. "The new way to break down a match." on black.
// `f` is frames since Act 0 began.
import { AbsoluteFill } from 'remotion'
import { FPS, progress } from '../anim'
import { PERTH, ShotView } from '../edit/GoalEdit'
import { LogoLockup } from '../Logo'
import { CARD_FONT, TitleCard, cardTimes } from '../TitleCard'

// Beats, in frames from the start of Act 0.
const INTRO = { word: [4, 16] as const, logo: [14, 30] as const, out: [70, 78] as const }
export const PREVIEW = { from: 76, len: Math.round(PERTH.len * FPS) }
const NEW_WAY = PREVIEW.from + PREVIEW.len
/** The opening ends as the new-way card's text has gone; the living room's black takes over from there. */
export const INTRODUCING_LEN = cardTimes(NEW_WAY).textOut[1]

// ---------------- 1. Introducing Tapp'd ----------------

const Intro = ({ f }: { f: number }) => {
  const out = 1 - progress(f, ...INTRO.out)
  const word = progress(f, ...INTRO.word) * out
  const logo = progress(f, ...INTRO.logo) * out
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <div
        style={{
          position: 'absolute',
          top: 330,
          width: 1920,
          textAlign: 'center',
          fontFamily: CARD_FONT,
          fontSize: 64,
          fontWeight: 700,
          color: '#f4f1ea',
          opacity: word,
          transform: `translateY(${(1 - word) * 10}px)`,
        }}
      >
        Introducing
      </div>
      <LogoLockup size={190} style={{ position: 'absolute', top: 450, left: 0, width: 1920, opacity: logo, transform: `scale(${0.9 + 0.1 * logo})` }} />
    </AbsoluteFill>
  )
}

// ---------------- 2. The preview ----------------

const Preview = ({ p }: { p: number }) => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <AbsoluteFill style={{ opacity: progress(p, 0, 6) * (1 - progress(p, PREVIEW.len - 9, PREVIEW.len - 1)) }}>
      <ShotView id="preview" s={PERTH} t={p / FPS} />
    </AbsoluteFill>
  </AbsoluteFill>
)

// ---------------- The opening ----------------

export const Introducing = ({ f }: { f: number }) => {
  if (f < PREVIEW.from + 2) return <Intro f={f} />
  if (f < NEW_WAY) return <Preview p={f - PREVIEW.from} />
  return <TitleCard f={f} card={{ at: NEW_WAY, lead: 'The new way to', accent: 'break down a match.', fromBlack: true }} />
}

