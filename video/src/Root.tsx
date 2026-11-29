import { Composition, Series } from 'remotion'
import { FPS } from './anim'
import { Act0 } from './act0/Act0'
import { ACT0_DURATION } from './act0/timeline'
import { ACT2_DURATION, Act2 } from './act2/Act2'
import { ACT3_DURATION, Act3 } from './act3/Act3'
import { ACT4_DURATION, Act4 } from './act4/Act4'
import { DRAW_ON_THE_PLAY_DURATION, DrawOnThePlay } from './docs/DrawOnThePlay'
import { FIND_A_MOMENT_DURATION, FindAMoment } from './docs/FindAMoment'
import { SET_THE_TIMING_DURATION, SetTheTiming } from './docs/SetTheTiming'
import { READING_THE_PITCH_DURATION, ReadingThePitch } from './docs/ReadingThePitch'
import { OVERLAYS_DURATION, Overlays } from './docs/Overlays'
import { TELL_THE_STORY_DURATION, TellTheStory } from './docs/TellTheStory'
import { OVERLAP_COACH_DURATION, OverlapCoachCut } from './breakdowns/overlap/OverlapCoachCut'
import { AbstractOpening, OPENING_TEST_LEN } from './opening/AbstractOpening'
import { MOMENT_OPTION_LEN, MomentOption } from './opening/MomentOptions'

// Script: video/script.md. Act 0 ends on the coach's whiteboard; Act 2 opens on Tapp'd and picks up on the coach's
// laptop in the locker room; Act 3 shows the features, Act 4 closes on the logo. (There is no Act 1: the analysis
// room was cut.)
const Hero = () => (
  <Series>
    <Series.Sequence durationInFrames={ACT0_DURATION}>
      <Act0 />
    </Series.Sequence>
    <Series.Sequence durationInFrames={ACT2_DURATION}>
      <Act2 />
    </Series.Sequence>
    <Series.Sequence durationInFrames={ACT3_DURATION}>
      <Act3 />
    </Series.Sequence>
    <Series.Sequence durationInFrames={ACT4_DURATION}>
      <Act4 />
    </Series.Sequence>
  </Series>
)

const size = { fps: FPS, width: 1920, height: 1080 }

export const RemotionRoot = () => (
  <>
    <Composition id="Hero" component={Hero} durationInFrames={ACT0_DURATION + ACT2_DURATION + ACT3_DURATION + ACT4_DURATION} {...size} />
    <Composition id="Act0" component={Act0} durationInFrames={ACT0_DURATION} {...size} />
    <Composition id="Act2" component={Act2} durationInFrames={ACT2_DURATION} {...size} />
    <Composition id="Act3" component={Act3} durationInFrames={ACT3_DURATION} {...size} />
    <Composition id="Act4" component={Act4} durationInFrames={ACT4_DURATION} {...size} />
    {/* The docs' "Reading the pitch" clip (frontend/public/docs-media/workspace-markers.mp4). */}
    <Composition id="ReadingThePitch" component={ReadingThePitch} durationInFrames={READING_THE_PITCH_DURATION} {...size} />
    {/* The docs' "Find a moment" clip (frontend/public/docs-media/workspace-moment.mp4). */}
    <Composition id="FindAMoment" component={FindAMoment} durationInFrames={FIND_A_MOMENT_DURATION} {...size} />
    {/* The docs' "Draw on the play" clip (frontend/public/docs-media/workspace-draw.mp4). */}
    <Composition id="DrawOnThePlay" component={DrawOnThePlay} durationInFrames={DRAW_ON_THE_PLAY_DURATION} {...size} />
    {/* The docs' "Set the timing" clip (frontend/public/docs-media/workspace-timeline.mp4). */}
    <Composition id="SetTheTiming" component={SetTheTiming} durationInFrames={SET_THE_TIMING_DURATION} {...size} />
    {/* The docs' Overlays clip (frontend/public/docs-media/overlays.mp4). */}
    <Composition id="Overlays" component={Overlays} durationInFrames={OVERLAYS_DURATION} {...size} />
    {/* The landing page's "Tell the story in one clip" video (frontend/public/docs-media/workspace-story.mp4). */}
    <Composition id="TellTheStory" component={TellTheStory} durationInFrames={TELL_THE_STORY_DURATION} {...size} />
    {/* Breakdown 2's coach cut, on the screen recording (video/breakdowns/02-the-overlap-coach-cut.md). */}
    <Composition id="OverlapCoachCut" component={OverlapCoachCut} durationInFrames={OVERLAP_COACH_DURATION} {...size} />
    {/* Test cuts for the hero's opening text screens, three animation styles (src/opening/AbstractOpening.tsx). */}
    <Composition id="OpeningNeonInk" component={() => <AbstractOpening variant={1} />} durationInFrames={OPENING_TEST_LEN} {...size} />
    <Composition id="OpeningLightTrails" component={() => <AbstractOpening variant={2} />} durationInFrames={OPENING_TEST_LEN} {...size} />
    <Composition id="OpeningPulses" component={() => <AbstractOpening variant={4} />} durationInFrames={OPENING_TEST_LEN} {...size} />
    {/* Test cuts for the first screen's animation: rewind, memory, stopwatch (src/opening/MomentOptions.tsx). */}
    <Composition id="MomentRewind" component={() => <MomentOption variant={1} />} durationInFrames={MOMENT_OPTION_LEN} {...size} />
    <Composition id="MomentMemory" component={() => <MomentOption variant={2} />} durationInFrames={MOMENT_OPTION_LEN} {...size} />
    <Composition id="MomentStopwatch" component={() => <MomentOption variant={3} />} durationInFrames={MOMENT_OPTION_LEN} {...size} />
  </>
)
