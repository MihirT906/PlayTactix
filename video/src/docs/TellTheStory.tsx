// The "Tell the story in one clip" video for the landing page (frontend/public/docs-media/workspace-story.mp4): a
// finished edit of two goals, Perth's overlap and Sakai's run into the gap (../edit/GoalEdit.tsx).
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion'
import { FPS, clamp01, hump, progress } from '../anim'
import { AUCKLAND, PERTH, ShotView } from '../edit/GoalEdit'

const SHOTS = [PERTH, AUCKLAND]
const CUT = PERTH.len
const END = PERTH.len + AUCKLAND.len
export const TELL_THE_STORY_DURATION = Math.round(END * FPS)

/** Two bars along the top, one per goal, filling as it plays. */
const Progress = ({ t }: { t: number }) => {
  const starts = [0, CUT]
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 40, display: 'flex', gap: 16 }}>
      {SHOTS.map((s, i) => (
        <div key={i} style={{ flex: s.len, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}>
          <div style={{ width: `${100 * clamp01((t - starts[i]) / s.len)}%`, height: '100%', background: '#fff' }} />
        </div>
      ))}
    </div>
  )
}

export const TellTheStory = () => {
  const t = useCurrentFrame() / FPS
  // Punch through the cut between the goals: the first rushes at the camera, the second starts from far out.
  const rush = progress(t, CUT - 0.2, CUT, Easing.in(Easing.cubic))
  return (
    <AbsoluteFill style={{ backgroundColor: '#0e171e' }}>
      {t < CUT && (
        <AbsoluteFill style={{ transform: `scale(${1 + 1.1 * rush})`, filter: rush > 0.02 ? `blur(${18 * rush}px)` : undefined }}>
          <ShotView id="storyA" s={PERTH} t={t} />
        </AbsoluteFill>
      )}
      {t >= CUT && <ShotView id="storyB" s={AUCKLAND} t={t - CUT} />}
      <Progress t={t} />
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: 0.8 * hump(t, CUT - 0.07, CUT, CUT, CUT + 0.2) }} />
      <AbsoluteFill style={{ backgroundColor: '#0e171e', opacity: 1 - hump(t, 0, 0.2, END - 0.35, END - 0.03) }} />
    </AbsoluteFill>
  )
}
