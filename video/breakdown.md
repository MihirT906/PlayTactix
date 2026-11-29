# Breakdown: The 23% pass

| | |
|---|---|
| **Match** | Western Sydney Wanderers 4-1 Wellington Phoenix, A-League 2024/25, Round 9 (22 Dec 2024, match 1927964) |
| **Clip** | 08:53–09:17 on the match clock, about 24 seconds |
| **Goal** | Western Sydney's second: Kraev at 09:14 |
| **Tools** | Moments, Pass Probability, Sequence Trails, Player Focus, Link Players, Insights |

## The insight

On TV, Western Sydney's second goal looks like a slick counter finished by Kraev. Tapp'd shows it was decided 18 seconds earlier at the other end. Wellington centre-back Hughes had a 94% pass four metres away and chose a 23% one instead.

## Why this moment

Across the seven matches with local data, 485 passes were intercepted and 7 of those led to goals. This is the riskiest of the seven (23%), and it had by far the biggest gap to a safe option (94%).

## What the clip shows

1. **08:55.3, Hughes wins it.** He steps out of Wellington's back three to press Kraev on the touchline and wins the ball near halfway. He's under low pressure, with the nearest opponent about 7 m away, and has 1 second on the ball.
2. **08:56, the decision.** Pass Probability shows two options:
   - Sutton, 4 m away: **94%**.
   - Ishige, 20 m away, with Pelekanos about 1 m from him and Brillante close to the passing lane: **23%**.

   He picks Ishige.
3. **08:59, Bonetig intercepts.**
4. **09:02, the same choice, made the other way.** Clisby can play it back to Bonetig (100%) or forward to Milanovic (70%, which takes 6 Wellington players out of the game). He takes the risk and it pays.
5. **09:05–09:12, Milanovic carries it 41 m.** Western Sydney's chance of scoring goes from 3% to 21%.
6. **09:14, goal.** Borrello lays it off and Kraev scores, 76 m and 15 seconds after the interception. Hughes sprints 68 m back into his box, but can't stop it.

## Why it shows the value

- **Faster feedback:** it's a 25-second clip a coach can show one player: "Sutton was 4 m away at 94%."
- **A strategy conversation, not blame:** the pass to Ishige carried about 20 times the threat of the pass to Sutton, so it wasn't careless.
  - The clip puts two forward gambles seven seconds apart: 23% to beat 5 players, then 70% to beat 6.
  - The team question is when a one-in-four ball is worth it while your back line is near halfway.
- **Only possible with tracking data:** no broadcast shows the pass odds, the 1 m marking distance, or the scoring chance rising.

## How to recreate it

Western Sydney are red and attack left to right; Wellington are yellow.

1. Open **Western Sydney v Wellington Phoenix (22 Dec 2024)**.
2. In **Moments**, filter to Team in possession **WES**, Half **First**, Led to **Goal**.
   - Click the card **08:59 · 15s · Goal**: Transition v Def. Transition, Bonetig → Clisby → Nicolas Milanovic → Borrello → Kraev.
   - Drag the moment's left end back to **08:53**.
   - Alternatively, use **Create Custom Moment** with **8:53** for **24** seconds.
3. With the playhead at the start, turn on **Pass Probability** and leave it on for the whole clip. It shows both decisions.
4. Pause at **08:56.0**, then:
   - **Player Focus** on Hughes (yellow 15, bottom touchline, just left of halfway). Keep it to the end so his trail shows the run back.
   - **Link Players** on Ishige (yellow 9) and Pelekanos (red 13). Trim its bar to 08:55.3–08:56.3.
5. At **08:59.0**, turn on **Sequence Trails** to trace the counter.
6. Pause at **09:05** and add **Player Focus** on Milanovic (red 14), ending at 09:12.
7. Optionally, in **Insights**:
   - Add a **Pass Option** track with bar height **xPass**. The 94/23 and 100/70 pairs stand out.
   - Add a **Carry** track with bar height **Value added**. Milanovic's +0.19 is the tallest bar.
   - Add the **Momentum** metric.
8. To record, play at 0.5x and pause about 3 s at **08:56.0** and **09:02.0**. Both pairs of lines only show together at those frames. Then **Save Project**.

## Optional extension

Hughes's first-time pass at 00:44 also went straight to Borrello, and Sapsford scored 4 seconds later. Adding that moment first makes the clip "two turnovers, two goals, nine minutes." The data lists no passing options for that touch, so it works as context, not the headline.

## Runners-up for later breakdowns

- **Perth's winner at Brisbane (68:10):** right-back Risdon makes a 77 m overlap from his own half.
- **Victory v Western United (36:40):** Western United leave one outfield player back for a corner and concede 16 seconds after the kick. Arzani and Fornaroli each run about 90 m. This match has no expected-value data, so Momentum won't work there.

## Reference: frames and numbers

Match clock = (frame − period start frame) / 10. The first half starts at frame 10 in this match.

| Match clock | Frame | What happens | Numbers |
|---|---|---|---|
| 08:55.3 | 5363 | Hughes wins the ball | Low pressure; nearest opponent about 7 m |
| 08:56.0 | 5370 | Pause on Hughes's options | Sutton 94% (4 m); Ishige 23% (20 m), Pelekanos 1.3 m from him |
| 08:56.3 | 5373 | Hughes plays it towards Ishige | xThreat 0.046 vs Sutton's 0.002; would have bypassed 5 |
| 08:59.0 | 5400 | Bonetig intercepts | |
| 09:02.0 | 5430 | Pause on Clisby's options | Bonetig 100%; Milanovic 70%, bypasses 6 |
| 09:03.4 | 5444 | Clisby plays it to Milanovic | 26 m pass |
| 09:04.8–09:12.1 | 5458–5531 | Milanovic's carry | 41 m; scoring chance 3% → 21% (Value added +0.19) |
| 09:13.5 | 5545 | Borrello lays it off to Kraev | 44% |
| 09:14.1 | 5551 | Kraev scores | 15.1 s and 76 m after the interception; Hughes has run 68 m since his pass |
