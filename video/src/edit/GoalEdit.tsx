// Two real goals as a full-screen edit with a moving camera: zooms, freezes, slow-downs and big words. Shared by the
// landing page's story video (../docs/TellTheStory.tsx) and the launch video's opening (../opening/Introducing.tsx).
//  PERTH: Perth's overlap at Brisbane (match 1925299, 68:16–68:25; breakdown 2). Carluccio carries it at goal, two
//    defenders go to him, Risdon is free outside, his options come up, and Perth score.
//  AUCKLAND: Sakai's goal (match 1899585, 30:12–30:17; breakdown 3). Wellington's back line is set, Sakai runs into the
//    gap in it, Brimmer's options come up (Sakai is the risky one), and Sakai scores.
// Positions, events and pass probabilities are the real data's. The rectangles are drawn marks.
import { AbsoluteFill, Easing } from 'remotion'
import { FPS, type Pt, clamp01, hump, lerp, linear, progress, track } from '../anim'
import { HeroPitch, type Project } from '../act3/HeroPitch'
import { C } from '../act3/Pitch'
import { DISPLAY } from '../fonts'
import { A, AF, AUC } from '../match/games'
import { type MatchData, makeMatch } from '../match/match'
import { BURKE_GILROY, CARLUCCIO, F, OSHEA, RISDON } from '../match/perthGoal'
import { DATA } from '../match/perthGoalData'

const PER = makeMatch({
  ...DATA,
  matchId: 1925299,
  periodStartFrame: 30250,
  periodStartClock: 45 * 60,
  teams: {
    h: { name: 'Brisbane', acronym: 'BRR', shirt: '#ff8000', number: '#ffffff' },
    a: { name: 'Perth', acronym: 'PER', shirt: '#ffffff', number: '#000000' },
  },
  moments: [],
})

// ---------------- Shots ----------------
// Times are seconds from the shot's start. `df` is the tracking frame (10 per second), so the play runs fast, slows and
// freezes; `cam` is where the camera looks, in pitch metres, and how close (pixels per metre), tilted and turned.

type Cam = { x: number; y: number; k: number; tilt: number; rot: number }
type Caption = { from: number; to: number; words: string; accent: string }
export type Shot = {
  m: MatchData
  len: number
  goalAt: number
  burst: Pt // where the goal's ripples spread from
  df: [number, number][]
  cam: [number, Cam][]
  captions: Caption[]
  tag: string
}

const between = (m: MatchData, a: number, b: number, df: number): Pt => {
  const p = m.playerPos(a, df)
  const q = m.playerPos(b, df)
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
}
const cam = (p: Pt, k: number, tilt: number, rot = 0): Cam => ({ ...p, k, tilt, rot })
const GOAL: Pt = { x: -50, y: 0.5 }
// Perth's goal lands on Williams's finish: the ball's tracking drifts wide after it rather than going in.
const FINISH: Pt = { x: -48, y: -4.5 }

const P1 = PER.playerPos(CARLUCCIO, F.release)
export const PERTH: Shot = {
  m: PER,
  len: 9.7,
  goalAt: 8.75,
  burst: PER.ballPos(F.goal),
  tag: '68:16  BRISBANE v PERTH',
  df: [[0, 44212], [0.5, 44219], [2.6, 44256], [3.4, F.release], [5.7, F.release], [6.8, F.byline], [7.8, F.byline], [8.75, F.goal], [9.7, F.goal + 1]],
  cam: [
    [0, cam({ x: 0, y: 0 }, 14, 50, -8)],
    [0.95, cam(between(PER, CARLUCCIO, RISDON, 44228), 27, 34, 2)],
    [2.6, cam(between(PER, CARLUCCIO, RISDON, 44256), 29, 34, -1)],
    [3.4, cam({ x: P1.x - 2, y: P1.y }, 52, 20, 3)],
    [4.45, cam({ x: P1.x - 2, y: P1.y }, 55, 20, 4)],
    [4.85, cam({ x: -38.5, y: 18.5 }, 50, 24, -3)],
    [5.7, cam({ x: -39, y: 18.5 }, 53, 24, -4)],
    [6.8, cam({ x: -41.5, y: 5.6 }, 31.5, 18, 0)],
    [7.8, cam({ x: -42, y: 5.4 }, 33, 18, 0)],
    [8.65, cam({ x: -45, y: 1 }, 38, 30, 2)],
    [8.85, cam(FINISH, 60, 26, -3)],
    [9.7, cam(FINISH, 56, 26, -2)],
  ],
  captions: [
    { from: 0.55, to: 3.2, words: 'THE', accent: 'OVERLAP' },
    { from: 3.45, to: 4.6, words: 'TWO GO TO', accent: 'THE BALL' },
    { from: 4.85, to: 6.45, words: 'ONE IS', accent: 'FREE' },
  ],
}

const GAP = { a: { x: -42, y: 23.5 }, b: { x: -34, y: 11.5 } } // between Wootton and Sutton
export const AUCKLAND: Shot = {
  m: AUC,
  len: 9,
  goalAt: 7.55,
  burst: { x: -52.5, y: 0 },
  tag: '30:12  AUCKLAND v WELLINGTON',
  // It stops on the last frame before Brimmer's pass, with his four options up.
  df: [[0, 18114], [0.4, 18119], [1.7, 18128], [2.2, 18132], [3.3, 18132], [3.8, AF.pass], [5.5, AF.pass], [6.3, AF.receive], [7.55, 18176], [8.5, 18179]],
  cam: [
    [0, cam({ x: 0, y: 0 }, 14, 52, 9)],
    [0.95, cam({ x: -30, y: 8 }, 26, 36, -2)],
    [1.9, cam({ x: -32, y: 10 }, 28, 34, -1)],
    [2.35, cam({ x: -37.5, y: 16.5 }, 50, 22, 3)],
    [3.3, cam({ x: -37.5, y: 16.5 }, 53, 22, 4)],
    [3.95, cam({ x: -30, y: 16 }, 31, 20, 0)],
    [5.4, cam({ x: -30.5, y: 16 }, 33, 20, -1)],
    [6.3, cam({ x: -38, y: 13 }, 40, 30, -2)],
    [7.45, cam({ x: -46, y: 4 }, 38, 30, 1)],
    [7.65, cam(GOAL, 60, 26, 3)],
    [8.5, cam(GOAL, 56, 26, 2)],
  ],
  captions: [
    { from: 0.6, to: 2.1, words: 'A SET', accent: 'BACK LINE' },
    { from: 2.35, to: 3.6, words: 'FIND', accent: 'THE GAP' },
  ],
}

// ---------------- Camera ----------------

const snap = Easing.bezier(0.7, 0, 0.15, 1)

function camAt(s: Shot, t: number): Cam {
  const on = (get: (c: Cam) => number, ease = snap) => track(t, s.cam.map(([at, c]) => [at, get(c)] as const), ease)
  // Zoom in log space, so it feels even. A knock when the ball goes in.
  const since = t - s.goalAt
  const knock = since > 0 ? Math.exp(-since * 7) * Math.sin(since * 60) : 0
  return { x: on((c) => c.x), y: on((c) => c.y) + 0.35 * knock, k: Math.exp(on((c) => Math.log(c.k))), tilt: on((c) => c.tilt), rot: on((c) => c.rot) + 0.8 * knock }
}

/** How fast the picture is moving, in pixels a frame: it blurs the whips. */
function speed(s: Shot, t: number) {
  const a = camAt(s, Math.max(0, t - 1 / FPS))
  const b = camAt(s, t)
  return Math.hypot(b.x - a.x, b.y - a.y) * b.k + Math.abs(b.k / a.k - 1) * 700
}

// ---------------- Marks ----------------

/** A drawn rectangle, dragged out corner to corner, then lit. */
const Box = ({ P, k, a, b, t, lit }: { P: Project; k: number; a: Pt; b: Pt; t: number; lit: number }) => {
  if (t <= 0) return null
  const p = P(a.x, a.y)
  const q1 = P(b.x, b.y)
  const q = { x: lerp(p.x, q1.x, t), y: lerp(p.y, q1.y, t) }
  return (
    <rect
      x={Math.min(p.x, q.x)}
      y={Math.min(p.y, q.y)}
      width={Math.abs(q.x - p.x)}
      height={Math.abs(q.y - p.y)}
      rx={k * 0.25}
      fill={C.accent}
      fillOpacity={0.12 + 0.28 * lit}
      stroke={C.accent}
      strokeWidth={0.28 * k}
    />
  )
}

const Ring = ({ p, k, v, color }: { p: Pt; k: number; v: number; color: string }) =>
  v <= 0 ? null : <circle cx={p.x} cy={p.y} r={k * lerp(5, 1.75, v)} fill="none" stroke={color} strokeWidth={0.34 * k} opacity={v} />

const Ripples = ({ P, k, at, since }: { P: Project; k: number; at: Pt; since: number }) => {
  if (since <= 0 || since >= 0.8) return null
  const g = P(at.x, at.y)
  return (
    <g>
      {[0, 0.14, 0.28].map((d) => {
        const u = clamp01((since - d) / 0.5)
        return u > 0 ? <circle key={d} cx={g.x} cy={g.y} r={k * (1 + 13 * u)} fill="none" stroke={C.accent} strokeOpacity={1 - u} strokeWidth={k * 0.5} /> : null
      })}
    </g>
  )
}

const PerthMarks = (P: Project, k: number, t: number, df: number) => {
  const at = (i: number) => {
    const p = PER.playerPos(i, df)
    return P(p.x, p.y)
  }
  const out = 1 - progress(t, 4.7, 5)
  return (
    <g>
      <Ring p={at(BURKE_GILROY)} k={k} v={progress(t, 3.45, 3.7) * out} color="#FF4D9D" />
      <Ring p={at(OSHEA)} k={k} v={progress(t, 3.6, 3.85) * out} color="#FF4D9D" />
    </g>
  )
}

/** The outline around Wellington's back line: Team Shape on the four of them, in the order they stand. */
const BackLine = ({ P, k, df, v }: { P: Project; k: number; df: number; v: number }) => {
  if (v <= 0) return null
  const pts = A.BACK_LINE.map((i) => AUC.playerPos(i, df)).map((p) => P(p.x, p.y))
  const shown = v * (pts.length - 1)
  return (
    <g opacity={Math.min(1, v * 3)}>
      {pts.slice(1).map((p, i) => {
        const u = clamp01(shown - i)
        const a = pts[i]
        return u > 0 ? <line key={i} x1={a.x} y1={a.y} x2={lerp(a.x, p.x, u)} y2={lerp(a.y, p.y, u)} stroke="#fff" strokeWidth={0.42 * k} strokeLinecap="round" opacity={0.9} /> : null
      })}
    </g>
  )
}

// ---------------- The picture ----------------

// Drawn larger than the frame, so the tilted plane still fills it.
const BIG = { w: 3000, h: 2000 }

const Plot = ({ id, s, t, blur }: { id: string; s: Shot; t: number; blur: number }) => {
  const df = track(t, s.df, linear)
  const c = camAt(s, t)
  const perth = s === PERTH
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: C.frame, perspective: 1900 }}>
      <svg
        width={BIG.w}
        height={BIG.h}
        viewBox={`0 0 ${BIG.w} ${BIG.h}`}
        style={{
          position: 'absolute',
          left: (1920 - BIG.w) / 2,
          top: (1080 - BIG.h) / 2,
          transform: `rotateX(${c.tilt}deg) rotateZ(${c.rot}deg)`,
          filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined,
        }}
      >
        <HeroPitch
          id={id}
          m={s.m}
          view={{ cx: BIG.w / 2 - c.k * c.x, cy: BIG.h / 2 + c.k * c.y, k: c.k }}
          clip={{ x: 0, y: 0, ...BIG }}
          df={df}
          labelSize={clamp01((c.k - 14) / 12) * 10 + 34}
          tagSide={perth ? 'above' : 'left'}
          focus={perth ? RISDON : A.SAKAI}
          layers={
            perth
              ? { playerFocus: progress(t, 0.8, 1.2), passProb: hump(t, 6.75, 6.9, 7.75, 7.95), passDraw: progress(t, 6.8, 7.3, linear) }
              : { playerFocus: progress(t, 1.2, 1.6), passProb: hump(t, 3.9, 4.1, 5.35, 5.55), passDraw: progress(t, 4, 4.7, linear) }
          }
          under={(P, k) =>
            perth ? (
              <Box P={P} k={k} a={{ x: -33.1, y: 22.45 }} b={{ x: -47.4, y: 16.95 }} t={hump(t, 4.8, 5.15, 6.5, 6.9)} lit={hump(t, 5.15, 5.4, 6.2, 6.7)} />
            ) : (
              <g>
                <BackLine P={P} k={k} df={df} v={progress(t, 0.8, 1.5) * (1 - progress(t, 3.6, 3.85))} />
                <Box P={P} k={k} a={GAP.a} b={GAP.b} t={hump(t, 2.3, 2.7, 6.6, 6.9)} lit={hump(t, 2.8, 3, 6.2, 6.6)} />
              </g>
            )
          }
          over={(P, k) => (
            <g>
              {perth && PerthMarks(P, k, t, df)}
              <Ripples P={P} k={k} at={s.burst} since={t - s.goalAt} />
            </g>
          )}
        />
      </svg>
      {/* darker at the edges, and along the bottom where the words go */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(8,16,22,0) 45%, rgba(8,16,22,0.65) 100%)' }} />
    </AbsoluteFill>
  )
}

const pop = Easing.out(Easing.back(1.7))

const Words = ({ t, c }: { t: number; c: Caption }) => {
  const out = progress(t, c.to - 0.14, c.to)
  if (t < c.from || t > c.to) return null
  const all = [...c.words.split(' ').map((w) => ({ w, hot: false })), ...c.accent.split(' ').map((w) => ({ w, hot: true }))]
  return (
    <div style={{ position: 'absolute', left: 84, bottom: 70, display: 'flex', gap: 34, fontFamily: DISPLAY, fontWeight: 800, fontSize: 190, lineHeight: 1, opacity: 1 - out, transform: `translateX(${-60 * out}px)` }}>
      {all.map(({ w, hot }, i) => {
        const v = progress(t, c.from + i * 0.09, c.from + i * 0.09 + 0.24, pop)
        return (
          <span
            key={i}
            style={{
              color: hot ? C.accent : '#fff',
              opacity: clamp01(v * 2),
              transform: `translateY(${(1 - v) * 90}px) scale(${0.6 + 0.4 * v})`,
              transformOrigin: '0 100%',
              textShadow: '0 6px 30px rgba(0,0,0,0.65), 0 2px 6px rgba(0,0,0,0.6)',
            }}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

/** GOAL, huge, as the ball goes in. */
const GoalWord = ({ since }: { since: number }) => {
  if (since < 0) return null
  const v = progress(since, 0, 0.22, pop)
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: 0.75 * (1 - progress(since, 0, 0.2, linear)) }} />
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 560,
          letterSpacing: 10,
          color: '#fff',
          opacity: clamp01(v * 2),
          transform: `scale(${lerp(1.9, 1, v) + 0.06 * since}) rotate(-4deg)`,
          textShadow: '0 12px 60px rgba(0,0,0,0.55)',
        }}
      >
        GOAL
      </div>
    </AbsoluteFill>
  )
}

export const ShotView = ({ id, s, t }: { id: string; s: Shot; t: number }) => {
  const tag = hump(t, 0.5, 0.75, 3, 3.2)
  return (
    <AbsoluteFill>
      <Plot id={id} s={s} t={t} blur={Math.min(14, Math.max(0, speed(s, t) - 45) / 9)} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgba(8,16,22,0) 62%, rgba(8,16,22,0.7))', opacity: Math.max(0, ...s.captions.map((c) => hump(t, c.from, c.from + 0.2, c.to - 0.2, c.to))) }} />
      <div style={{ position: 'absolute', left: 90, top: 84, fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, letterSpacing: 2, color: '#fff', opacity: tag, whiteSpace: 'pre', textShadow: '0 2px 12px rgba(0,0,0,0.7)' }}>{s.tag}</div>
      {s.captions.map((c) => (
        <Words key={c.from} t={t} c={c} />
      ))}
      <GoalWord since={t - s.goalAt} />
    </AbsoluteFill>
  )
}
