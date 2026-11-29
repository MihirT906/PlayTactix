// Add tactical overlays: four of Tapp'd's overlays at once, in a 2x2 grid, each on its own made-up play
// (../match/plays.ts) playing at real speed: Pitch Control on a switch of play, Voronoi on a 10 finding space between
// the lines, Pass Network on a team moving it round a low block, and the Event Map drawing a counter as it happens.
// `k` is frames since the grid came up.
import { FPS, type Pt, clamp01, progress } from '../anim'
import type { MatchData } from '../match/match'
import { BETWEEN, CIRCULATE, CIRCULATE_PASSES, COUNTER, COUNTER_EVENTS, SWITCH } from '../match/plays'
import { HeroPitch, type Project } from './HeroPitch'
import { C, Pill, type Rect, type View } from './Pitch'

export const GRID_LEN = 156

const GAP = 16
const PAD = 24
const CELL_W = (1920 - 2 * PAD - GAP) / 2
const CELL_H = (1080 - 2 * PAD - GAP) / 2
const cell = (col: number, row: number): Rect => ({ x: PAD + col * (CELL_W + GAP), y: PAD + row * (CELL_H + GAP), w: CELL_W, h: CELL_H })
const viewIn = (r: Rect): View => ({ cx: r.x + r.w / 2, cy: r.y + r.h / 2, k: 8 })

const pts = (ps: Pt[]) => ps.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
const shirt = (m: MatchData, i: number) => m.kit(i).shirt

// ---------------- Voronoi ----------------

const PITCH_RECT: Pt[] = [
  { x: -52.5, y: -34 },
  { x: 52.5, y: -34 },
  { x: 52.5, y: 34 },
  { x: -52.5, y: 34 },
]
/** Keep the part of `poly` nearer to `a` than to `b`. */
function clipNearer(poly: Pt[], a: Pt, b: Pt): Pt[] {
  const n = { x: b.x - a.x, y: b.y - a.y }
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  const side = (p: Pt) => (p.x - mid.x) * n.x + (p.y - mid.y) * n.y
  const out: Pt[] = []
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]
    const sp = side(p)
    const sq = side(q)
    if (sp <= 0) out.push(p)
    if (sp <= 0 !== sq <= 0) {
      const t = sp / (sp - sq)
      out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })
    }
  })
  return out
}
const Voronoi = ({ m, df, P, o }: { m: MatchData; df: number; P: Project; o: number }) => {
  const pos = m.players.map((_, i) => m.playerPos(i, df))
  return (
    <g opacity={o}>
      {pos.map((p, i) => {
        let c = PITCH_RECT
        pos.forEach((q, j) => {
          if (j !== i && c.length) c = clipNearer(c, p, q)
        })
        return <polygon key={i} points={pts(c.map((q) => P(q.x, q.y)))} fill={shirt(m, i)} fillOpacity={0.26} stroke="rgba(255,255,255,0.75)" strokeWidth={1.5} strokeLinejoin="round" />
      })}
    </g>
  )
}

// ---------------- Pass Network ----------------

// Passes between team-mates so far this half (made up), by shirt number; the clip's own passes add to them.
const NETWORK: [team: 'h' | 'a', a: number, b: number, count: number][] = [
  ['h', 1, 4, 8], ['h', 1, 5, 7], ['h', 4, 5, 12], ['h', 4, 6, 14], ['h', 5, 6, 11], ['h', 6, 8, 15], ['h', 6, 10, 13],
  ['h', 8, 10, 9], ['h', 4, 2, 7], ['h', 5, 3, 8], ['h', 2, 8, 11], ['h', 3, 10, 10], ['h', 8, 7, 8], ['h', 10, 11, 7],
  ['h', 7, 9, 5], ['h', 11, 9, 5], ['h', 2, 7, 6], ['h', 3, 11, 6],
  ['a', 1, 4, 4], ['a', 4, 5, 6], ['a', 4, 2, 4], ['a', 5, 3, 4], ['a', 6, 8, 7], ['a', 8, 10, 6], ['a', 6, 4, 5],
  ['a', 10, 5, 5], ['a', 9, 11, 3], ['a', 8, 9, 3],
]
const NET_MAX = 20
const Network = ({ m, df, P, k, o }: { m: MatchData; df: number; P: Project; k: number; o: number }) => {
  const t = df / 10
  const extra = (a: number, b: number) => CIRCULATE_PASSES.filter(([x, y, at]) => at <= t && ((x === a && y === b) || (x === b && y === a))).length
  const pulse = (a: number, b: number) =>
    Math.max(0, ...CIRCULATE_PASSES.filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).map(([, , at]) => clamp01(1 - Math.abs(t - at) / 0.35)))
  return (
    <g opacity={o}>
      {[...NETWORK]
        .sort((x, y) => x[3] - y[3])
        .map(([team, a, b, count]) => {
          const n = count + (team === 'h' ? extra(a, b) : 0)
          const s = n / NET_MAX
          const pa = m.playerPos(m.byNum(team, a), df)
          const pb = m.playerPos(m.byNum(team, b), df)
          const A = P(pa.x, pa.y)
          const B = P(pb.x, pb.y)
          const hot = team === 'h' ? pulse(a, b) : 0
          return (
            <line
              key={`${team}${a}-${b}`}
              x1={A.x}
              y1={A.y}
              x2={B.x}
              y2={B.y}
              stroke={hot > 0 ? C.possession : m.teams[team].shirt}
              strokeOpacity={team === 'h' ? 0.4 + 0.5 * s + 0.1 * hot : 0.25 + 0.3 * s}
              strokeWidth={k * (0.2 + 1.3 * s) + hot * k * 0.5}
              strokeLinecap="round"
            />
          )
        })}
    </g>
  )
}

// ---------------- Event Map ----------------

const Comet = ({ id, a, b, color, width }: { id: string; a: Pt; b: Pt; color: string; width: number }) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  if (d < 1) return null
  const n = { x: -(b.y - a.y) / d, y: (b.x - a.x) / d }
  const h = width / 2
  return (
    <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
          <stop offset="0" stopColor={color} stopOpacity={0.12} />
          <stop offset="1" stopColor={color} stopOpacity={1} />
        </linearGradient>
      </defs>
      <polygon points={pts([a, { x: b.x + n.x * h, y: b.y + n.y * h }, { x: b.x - n.x * h, y: b.y - n.y * h }])} fill={`url(#${id})`} />
      <circle cx={b.x} cy={b.y} r={h} fill={color} />
    </g>
  )
}
const ArrowMark = ({ path, color, width, head, opacity = 1, dashed = false }: { path: Pt[]; color: string; width: number; head: number; opacity?: number; dashed?: boolean }) => {
  if (path.length < 2) return null
  const b = path[path.length - 1]
  const a = path[path.length - 2]
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const u = { x: (b.x - a.x) / d, y: (b.y - a.y) / d }
  const base = { x: b.x - u.x * head, y: b.y - u.y * head }
  return (
    <g opacity={opacity}>
      <polyline points={pts([...path.slice(0, -1), base])} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? `${width * 2} ${width * 1.6}` : undefined} />
      <polygon points={pts([b, { x: base.x - u.y * head * 0.55, y: base.y + u.x * head * 0.55 }, { x: base.x + u.y * head * 0.55, y: base.y - u.x * head * 0.55 }])} fill={color} />
    </g>
  )
}
// Earlier in the match (made up), drawn faint under the counter as it happens.
const EARLIER: { kind: 'pass' | 'carry'; a: [number, number]; b: [number, number] }[] = [
  { kind: 'pass', a: [5, 18], b: [22, 24] },
  { kind: 'carry', a: [22, 24], b: [34, 20] },
  { kind: 'pass', a: [34, 20], b: [44, 6] },
  { kind: 'pass', a: [-12, -18], b: [8, -26] },
  { kind: 'carry', a: [8, -26], b: [20, -22] },
  { kind: 'pass', a: [20, -22], b: [30, -8] },
  { kind: 'pass', a: [-20, 10], b: [-2, 2] },
]
const EventMap = ({ m, df, P, k, o }: { m: MatchData; df: number; P: Project; k: number; o: number }) => {
  const t = df / 10
  const home = m.teams.h.shirt
  const ballAt = (s: number) => {
    const b = m.ballPos(s * 10)
    return P(b.x, b.y)
  }
  return (
    <g opacity={o}>
      {EARLIER.map((e, i) => {
        const a = P(e.a[0], e.a[1])
        const b = P(e.b[0], e.b[1])
        return (
          <g key={`e${i}`} opacity={0.35}>
            {e.kind === 'pass' ? <Comet id={`em-old-${i}`} a={a} b={b} color={home} width={1.3 * k} /> : <ArrowMark path={[a, b]} color={home} width={0.5 * k} head={1.6 * k} />}
          </g>
        )
      })}
      {COUNTER_EVENTS.map((e, i) => {
        if (t <= e.t0) return null
        const now = Math.min(t, e.t1)
        if (e.kind === 'run' && e.who !== undefined) {
          const path: Pt[] = []
          for (let s = e.t0; s < now; s += 0.15) {
            const p = m.playerPos(e.who, s * 10)
            path.push(P(p.x, p.y))
          }
          const p = m.playerPos(e.who, now * 10)
          path.push(P(p.x, p.y))
          return <ArrowMark key={i} path={path} color={home} width={0.45 * k} head={1.5 * k} opacity={0.75} dashed />
        }
        const a = ballAt(e.t0)
        const b = ballAt(now - 0.001)
        return e.kind === 'pass' ? <Comet key={i} id={`em-${i}`} a={a} b={b} color={home} width={1.5 * k} /> : <ArrowMark key={i} path={[a, b]} color={home} width={0.55 * k} head={1.8 * k} />
      })}
    </g>
  )
}

// ---------------- The grid ----------------

type CellSpec = { name: string; m: MatchData; rect: Rect; layer: (m: MatchData, df: number, P: Project, k: number, o: number) => React.ReactNode; pitchControl?: boolean }
const CELLS: CellSpec[] = [
  { name: 'Pitch Control', m: SWITCH, rect: cell(0, 0), layer: () => null, pitchControl: true },
  { name: 'Voronoi', m: BETWEEN, rect: cell(1, 0), layer: (m, df, P, _k, o) => <Voronoi m={m} df={df} P={P} o={o} /> },
  { name: 'Pass Network', m: CIRCULATE, rect: cell(0, 1), layer: (m, df, P, k, o) => <Network m={m} df={df} P={P} k={k} o={o} /> },
  { name: 'Event Map', m: COUNTER, rect: cell(1, 1), layer: (m, df, P, k, o) => <EventMap m={m} df={df} P={P} k={k} o={o} /> },
]

export const OverlayGrid = ({ k }: { k: number }) => (
  <g>
    <rect width={1920} height={1080} fill={C.frame} />
    {CELLS.map((c, i) => {
      const df = (Math.max(0, k - 4) * 10) / FPS
      const o = progress(k, 6 + i * 4, 18 + i * 4)
      return (
        <g key={c.name}>
          <defs>
            <clipPath id={`grid-${i}`}>
              <rect x={c.rect.x} y={c.rect.y} width={c.rect.w} height={c.rect.h} rx={14} />
            </clipPath>
          </defs>
          <g clipPath={`url(#grid-${i})`}>
            <HeroPitch
              id={`grid${i}`}
              m={c.m}
              view={viewIn(c.rect)}
              clip={c.rect}
              df={df}
              layers={{ pitchControl: c.pitchControl ? o : 0 }}
              under={(P, kk) => c.layer(c.m, df, P, kk, o)}
            />
          </g>
          <Pill x={c.rect.x + 18 + (c.name.length * 24 * 0.6 + 24 * 1.1) / 2} y={c.rect.y + 34} text={c.name} size={24} opacity={progress(k, 2 + i * 4, 10 + i * 4)} />
        </g>
      )
    })}
  </g>
)
