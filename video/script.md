# Hero Video Script

## 1. Brief

| | |
|---|---|
| **Goal** | Show coaches, analysts and fans that the way they break down a play today (a TV crew, a video editor, a whiteboard) falls short, and that Tapp'd is one tool made for it: find the moment, see the tactics, draw on it, and show it to someone |
| **Audience** | Coaches first, then fans and creators. The opening gives each its own scene |
| **Length** | ~100s as built, 2 minutes at most (Act 0 29.1s, Act 2 12.5s, Act 3 52.4s, Act 4 6s) |
| **Format** | 16:9 MP4 (`npm run render` → `out/hero.mp4`) |
| **Data** | Real tracking data from Act 0's creator and coach scenes on: Victory's counter against Western United (match 1959846, 36:44–36:56), from breakdown 5. Read the numbers uses Wellington's goal at Western Sydney (match 1927964, 58:40). Every number and name in the app comes from the data. Only the fan's TV channel is invented |
| **Sound** | None. The video is silent: captions and visual cues carry the story |
| **Look** | Flat, geometric cartoon (Option A). Act 0's scenes are muted; Tapp'd's full colours arrive on the laptop in Act 2 |

## 2. Core message

- **One line:** "Turn Match Data Into Tactical Stories." (the landing headline, on Tapp'd's intro card)
- **Value:** Tapp'd turns what you saw into something others can see: your squad, or your mates.
- **Story:** Every match has a moment you want to go back to → you've seen the pros go back to it → a fan watches a pundit (behind the picture, a control room full of crew) → a creator edits a breakdown (the camera cuts and the line points at nothing) → a coach uses a whiteboard (it can't play the match) → "There's a better way." → Tapp'd → find the moment, add overlays and move players, draw on it, read the numbers, build the clip → show it: the coach to the squad, the fan to a friend

## 3. Acts

Times are given within each act (each act starts at 0.0s).

| Act | Name | Time (approx.) |
|---|---|---|
| 0 | Cold open: every match has a moment you want to go back to; then how a fan, a creator and a coach break down a play today, and where each falls short | 29.1s |
| 2 | Enter Tapp'd: a full-screen intro, then the coach opens the laptop and the match turns into the Tapp'd plot | 12.5s |
| 3 | The payoff: six title cards on black, each followed by the feature done in the app on a real goal. The last is a split screen: the squad, and the fan's friend | 52.4s |
| 4 | Close: logo, headline, who it's for, call to action | 6s |

---

## Act 0: Cold open: the moment, then the fan, the creator, the coach (0.0–29.1s)

**Job:** Open on the idea (every match has a moment you want to go back to, and the pros get to), then show the three ways people break down a play today, one person each, and end each scene on its limit with a caption over the dimmed scene. Then: "There's a better way." Act 2 answers it with Tapp'd.

**Captions:** Each scene ends with the scene dimming and a line fading in at the centre (Helvetica Neue bold, cream), with its last phrase in orange. All three name the tool, then its limit:

| Scene | Caption |
|---|---|
| The fan | A TV breakdown **needs a crew.** |
| The creator | A video editor **isn't made for tactics.** |
| The coach | A whiteboard **can't play the match.** |

**Branding:** The fan's TV channel is made up (`SPORTS 9`, no real pundits). The creator's editor is made up: no real product's name, logo or layout. The match on the creator's and coach's screens is the real move, drawn from the tracking data.

### The opening (~0.0–3.2s)

- **Screen:** Black. **"Every match has a moment you want to go back to."** fades in at the centre, with "you want to go back to." in orange.
- **Animation (Pulses style, see `src/opening/AbstractOpening.tsx`):** under the text, a glowing clip timeline. The playhead runs forward past an orange moment marker, rewinds back to it (cyan chevrons trail it as it goes), and lands on it. The marker sends out orange ripples.

### Into the living room (~3.0–4.6s)

- As the timeline fades, **"You've seen the pros go back to it."** appears at the centre, with "go back to it." in orange. It has no black screen of its own: the living room fades up behind it while it's on screen, the TV glowing, the fan on the couch.
- The line fades as the remote comes up.

### The fan (~4.6–12.5s)

- **Set:** A living room at night, seen from behind the couch. A flat TV on the far wall is the only light. In the foreground: the back of the fan's head and shoulders above the couch (a hoodie), and their hand holding a remote.
- **The remote (~0.8s):** The TV shows static. The remote comes up.
- **CH 9 (~1.7s):** The thumb presses, static, and a soccer tactics touchscreen rolls in (washed out, scanlines, `CH 09` in green). A pundit's finger reaches in and presses one player disc. The drag is still to come.
- **The push (~0.8s):** The camera pushes into the TV until the touchscreen picture fills the frame. The scanlines fall away.
- **The control room (~4.6s):** The picture never changes; the room around it does. There is no studio set: the pundit is only ever seen on screen.
  1. The camera pulls back from the same picture, but now it sits in a different frame: the `PROGRAM` monitor at the centre of a wall of monitors in a dark control room. The other monitors show camera feeds and replays.
  2. The pull-back carries on, revealing the crew at the desk in front of the wall, each lit by their own screens: an analyst tagging the match on a timeline full of markers, an editor cutting the replay on two monitors, the telestrator operator at a tablet, and a producer in a headset.
  3. Their screens are making what the fan is watching, in sync with the program monitor: as the operator's stylus moves on the tablet, the disc drags into space and the dashed arrow draws on the big monitor at the same moment, and the producer's fingers count down 3, 2, 1 as the replay rolls.
- **Caption (last ~1.7s):** "A TV breakdown **needs a crew.**" Hard cut.

### The creator (9.3–16.0s)

- **Set:** A tactics channel's editing desk at night: a big monitor, a podcast mic on an arm in the foreground, the glow of a ring light off to the side.
- **On the monitor:** A video editor titled `Tactics Tuesday – ep. 12 – Edit`: a media bin (`match_full.mp4`, `intro.mp4`, `theme.mp3`, `thumbnail.png`), drawing tools (the pen is selected), the preview, a Shape panel, and a timeline with V2, V1 (`match_full.mp4`) and A1 tracks.
- **Action:**
  1. The match is paused at 36:48, Fornaroli carrying it and Arzani starting his run in behind. The cursor draws a yellow arrow on the preview along Arzani's run, and an `Arrow 1` clip drops into V2. The Shape panel reads `Position fixed`.
  2. The cursor clicks play. The broadcast camera pans with the ball, and then cuts to a close-up of Fornaroli. The arrow stays where it was drawn, pointing at nothing.
- **Caption (13.8–16.0s):** "A video editor **isn't made for tactics.**" Hard cut.

### The coach (16.0–~26.0s)

- **Set:** A small club's locker room under fluorescent light: tiled walls, kit on pegs, a wheeled whiteboard with a printed pitch and magnets, a laptop on a low bench facing the players, and five players on the bench along the right wall. The coach wears a cap and a navy training top with orange trim, with a whistle. It's the same coach as The overlap coach cut.
- **One continuous shot, no cuts.** The camera moves in to the laptop and back out to the whiteboard, so it all reads as one place.
  1. **The wide shot (~1s):** the coach stands between the laptop and the whiteboard, the players on the bench.
  2. **In to the laptop (~3s):** the camera pushes slowly in over the coach's shoulder until the laptop's video player fills most of the frame: the match, a scrubber with a time bubble while he drags. He drags from 36:58 back to 36:54 (past it: Arzani is already by the byline), back too far to 36:40 (the corner), then forward to 36:46.5, a second late: Fornaroli's carry has started.
  3. **Back out to the whiteboard (~5s):** the camera pulls back out to the wide shot as he turns to the board. He draws Arzani's run in behind as a big arrow and slides a magnet into the gap. He walks back and presses play on the laptop. The broadcast cuts to a close-up of Fornaroli, so the gap he drew isn't on screen. The players look from the board to the laptop and back. One shrugs, one gets his phone out. The coach's shoulders drop.
- **Caption (last ~1.8s):** "A whiteboard **can't play the match.**" Hard cut to black.

### The bridge (~26.0–27.9s)

- **Screen:** Black. **"There's a better way."** fades in, centred, with "better way." in orange. It fades out to black, and Act 2 answers at once with Tapp'd's full-screen intro.

---

## Act 2: Enter Tapp'd (0.0–12.5s)

**Job:** Answer "There's a better way." straight away with Tapp'd, then put it in the coach's hands: he opens the laptop in the locker room, and the match on it turns into Tapp'd's plot.

### Shot 2.1: Tapp'd, full screen (0.0–3.0s)

- **Action:**
  1. Straight out of Act 0's black, a navy backdrop fades up.
  2. The Tapp'd logo (the real mark, with white ink) and the `TAPP'D` wordmark scale in, centred.
  3. Below them: **"Turn Match Data Into Tactical Stories."**, in Barlow Condensed, with "Tactical Stories." in orange.
  4. Fade to black.

**Set (2.2 on):** The same locker room, after the session. The players have gone and the lights are half off. The coach sits alone on the bench, seen over his right shoulder, with the laptop on his knees. The whiteboard is in the background, softly out of focus. The laptop screen is the main light: it lights the keys, the hands and the side of the coach's head, first in the match's muted green, then in Tapp'd's brighter greens.

### Shot 2.2: Open the laptop (3.0–4.7s)

- **Action:** The room fades up dimly with the laptop closed. The coach lifts the lid: first its grey back, then the dark screen as it stands up.

### Shot 2.3: The screen wakes (4.7–6.5s)

- **Action:** The screen fades up on the match at a broadcast angle (`MEL 1 – 1 WEU`, `36:44`), the move from Act 0. Its light spills over the keys, hands and the coach. Valadon wins it at the edge of Victory's box and finds Fornaroli, who sets off with it.

### Shot 2.4: Broadcast → plot, Tapp'd takes over (6.5–10.4s)

- **On the screen:**
  1. The broadcast angle tilts up into a top-down view of the whole pitch. The stands and score bar fall away, the players collapse into numbered dots, and colour floods in.
  2. Tapp'd's markers switch on: a yellow ring on Fornaroli with the ball, a cyan ring on Arzani as his passing option, a pink ring on Vickery chasing Fornaroli, and an orange dashed line for Arzani's run in behind.
  3. The Tapp'd top bar drops in.
- **Action:** The coach leans in.

### Shot 2.5: Into the app (10.4–12.5s)

- **Camera:** Pushes into the laptop screen until it fills the frame. A beat on the app, then fade to black for Act 3's first title card.

## Act 3: The payoff (0.0–52.4s)

**Job:** Show Tapp'd doing what each of the three couldn't: find the moment without scrubbing, see the tactics, draw marks that stay on the players, back the point with numbers, build the clip, and show it.

**The move:** Real tracking data, not a choreographed play. Melbourne Victory 3-4 Western United (A-League 2024/25, match 1959846), Victory's second goal, the counter from Western United's corner (see breakdown 5, *Sixteen seconds*). Valadon wins it at 36:44.2. Fornaroli (navy 10) carries it 37 m, Arzani (navy 7) runs in behind, Fornaroli's 35 m pass finds him, Arzani carries to the byline and cuts it back 15 m, and Fornaroli scores at 36:56.3. Western United kept three back at the corner: Russell (white 13), Vickery (white 37) and Bozinovski (white 23). Victory are navy and attack left to right; Western United are white, from the match's kits.

**The numbers beat uses a second match.** Victory's move only ever has one passing option at a time, so Read the numbers uses Wellington's goal at Western Sydney (match 1927964, 58:40.1; see breakdown 4), where Payne, wide on the right, has a pullback and two crosses. The app's top bar shows the match name, so the switch reads; the title card covers the cut.

**Numbers and names:** Every number and name on screen comes from the app's data, in the app's formats (`#10 B. Fornaroli`, `98%`, link lengths like `4.3m`). Names appear only where the app shows them.

**Navigation at 2x:** Cursor moves and the pauses between clicks run at twice the earlier pace. The match itself always plays at real speed.

**Set:** Tapp'd full screen, laid out like the real app: the top bar (with the match name), the **left rail** (Build: Moments, Insights, Overlays, Settings; Draw: Player Focus, Link Players, Team Shape, Draw Rectangle, Draw Line, Draw Arrow, Erase), the plot, and the timeline under it from the overlays beat on.

**Title cards:** The app fades to black, a line fades in at the centre (Helvetica Neue bold, cream) with its last phrase in Tapp'd orange (`#fe7f2d`), and the black fades away to the feature. Each card is about 1.9s.

### Card: "No more scrubbing. **Find the moment.**"

Act 3 opens on black, straight from Act 2.

### Find the moment (~3s)

1. The app, with the match playing live.
2. The cursor clicks **Moments**. The panel lists the real moments around the counter, as the app does, including `36:42 · 3s` (MEL Build Up · High Block WEU), `36:44 · 9s · Led to goal` (MEL Create · Medium Block WEU, B. Fornaroli) and `36:50 · 6s · Goal` (MEL Finish · Low Block WEU, D. Arzani → B. Fornaroli shot).
3. It clicks `36:44 · 9s · Led to goal`. It's tagged `In clip`, and the plot jumps to the start of its clip, 36:41.3. **Back**.

### Card: "Add tactical **overlays.**"

### Add tactical overlays (~5s)

Pitch Control only. No moving players.

1. The timeline rises with the Clip rows. The cursor clicks the ruler at 36:45.5, as Fornaroli starts his carry.
2. **Overlays**, **Pitch Control** (`On`), **Back**. The pitch shades navy and white.
3. **Play**, about 2.5s at real speed to 36:48: as Fornaroli carries it, the navy spreads up the pitch (Victory go from 17% of the pitch towards half of it). Pause.

### Card: "Draw **on it.**"

### Draw on it (~7s)

No overlays: Pitch Control's bar ends where the drawing starts, so the plot is clean.

1. **Link Players**: the cursor joins Western United's three players who stayed back, Bozinovski to Russell to Vickery, into a line. Each link shows its length in the app's format.
2. **Draw Arrow**: it drags an arrow from Arzani along his run in behind, to where he'll take the pass.
3. **Play** to 36:50.2: Fornaroli releases it, and Arzani runs onto the arrow. The links stretch with the players. Pause.

### Card: "Read the **numbers.**"

### Read the numbers (~6s)

The second match: Wellington at Western Sydney, paused at 58:38.8, when all of Payne's options are on at once. Payne (yellow 6) is wide on the right near the byline, with three kinds of option.

1. **Overlays**, **Pass Probability** (`On`). Lines draw out to each option:
   - the pullback to Sheridan (yellow 27): **98%**
   - the near-post cross to Nagasawa (yellow 25): **26%**
   - the far-post cross to Ishige (yellow 9): **45%**, with Walker (yellow 41) beside him at 44%
2. **Insights**: a `Runs · WEL` track opens, each bar as tall as its xThreat. Nagasawa's near-post run is the tallest (0.11): the least likely pass is the most dangerous.

### Card: "Build the **clip.**"

### Build the clip (~10s)

Back on Victory's move, with Insights open.

1. The cursor drags the end of the Moments bar from 36:56 out to 36:59, so the clip runs through the goal. Every bar's end follows.
2. The Insights `Runs · MEL` track shows Victory's three runs as rising bars, left to right: Fornaroli's run ahead of the ball (0.00), Arzani's run in behind (0.12), and Fornaroli's run to meet the cutback (0.47). The video labels each bar with its value; the app shows it on hover.
3. **Play** from 36:50.2: Fornaroli's 35 m pass, Arzani to the byline, the cutback, and Fornaroli scores. The playhead runs past the tallest bar as the ball goes in.

### Card: "Show your squad. **Show your mates.**"

### Show it (~10s)

- **Save:** the cursor clicks **Save Project**. The dot turns into a tick and a `Project saved` toast appears.
- **The split screen:** the app fades to navy, and two panels fade up side by side:
  - **Left, the locker room:** the next session. The laptop on the bench is plugged into the wall TV. The squad leans in, one points at the TV, one nods, and the one with the phone puts it down. The coach stands to the left of the TV.
  - **Right, the living room:** the fan from Act 0 and a friend on the couch, watching the TV.
  - **On both TVs:** the clip they just built, playing in Tapp'd: Fornaroli's pass, Arzani's run along the drawn arrow, the cutback and the goal.
  - **Speech bubbles** under the panels: the coach says *"Three stayed back. We still left this open."*; the fan, turning to the friend, says *"See that gap? That's on Stein."* ("Stein" is a stand-in name, not a player in the match.)
  - Both panels fade to navy.

## Act 4: Close (0.0–6.0s)

**Job:** Leave the viewer with what Tapp'd is, who it's for, and what to do next.

**Set:** Navy, straight out of the split screen.

- **0.0–0.5s:** One card fades in at the centre with the clip still playing inside it, on through Fornaroli's goal.
- **0.6–1.3s:** The Tapp'd logo (the real mark from `frontend/public/favicon.svg`, with white ink) and the `TAPP'D` wordmark resolve above the card.
- **1.3–1.9s:** **"You saw it. Now show it."** rises in below the card, in Barlow Condensed, with "Now show it." in orange.
- **1.9–2.3s:** A smaller line fades in below it: **"For coaches, analysts and fans."**
- **2.4–2.9s:** The call to action pops in: an orange pill, **"Build your first clip →"**.
- **2.9–5.5s:** Hold.
- **5.5–6.0s:** Fade to black, so the video loops cleanly into Act 0's black title card.

## 4. Visual style guide

- **Style:** Flat, geometric cartoon characters drawn in SVG
- **Act 0 palette:** dark blue-grey living room, its TV channel desaturated with faint scanlines; the control room dark, the crew lit only by their screens; the creator's desk dark, lit by the monitor; the locker room a flat fluorescent green-grey
- **Tappd palette (Act 2+):** the app's navy and orange (`#233d4d`, `#fe7f2d`); team colours from the match's kits (Victory `#000080`, Western United `#ffffff`; Western Sydney `#cd0000`, Wellington `#ffff00`)
- **Transitions:** hard cuts between Act 0's scenes, cuts through black between acts and before each Act 3 feature, a push into the laptop screen for the full-screen app

## 5. Open questions / assets needed

- [x] Which match or moment to feature: Victory's counter against Western United (match 1959846), with Wellington at Western Sydney (match 1927964) for the numbers
- [x] Logo file and brand colours
- [ ] Whether to cut a shorter hero loop
- [ ] The landing page still plays an older cut (`frontend/public/landing/intro.mp4`)
- [ ] Pitch Control in the video is an approximation from player positions, not the app's model
