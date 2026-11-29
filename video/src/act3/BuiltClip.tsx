// The clip as built in Act 3, for the payoff's TVs: the made-up move with its drawings (Link Players along the flat
// back four, the arrow for 7's run) and Pass Probability on 7's options before the cross, at tracking frame df.
import { progress } from '../anim'
import { MF, MOVE, MOVE_ARROW, MV } from '../match/plays'
import { HeroPitch, type Link } from './HeroPitch'
import type { Rect } from './Pitch'

const [B0, B1, B2, B3] = MV.BACK_FOUR
const LINKS: Link[] = [
  { a: B0, b: B1, o: 1 },
  { a: B1, b: B2, o: 1 },
  { a: B2, b: B3, o: 1 },
]

export const BuiltClip = ({ id, rect, df }: { id: string; rect: Rect; df: number }) => {
  const pad = 6
  const k = Math.min((rect.w - 2 * pad) / 116, (rect.h - 2 * pad) / 76)
  const view = { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2, k }
  const pass = progress(df, MF.crossOptions, MF.crossOptions + 2) * (1 - progress(df, MF.cross, MF.cross + 2))
  return (
    <HeroPitch
      id={id}
      m={MOVE}
      view={view}
      clip={rect}
      df={df}
      links={LINKS}
      arrows={[{ ...MOVE_ARROW, o: 1 }]}
      layers={{ passProb: pass, passDraw: progress(df, MF.crossOptions, MF.crossOptions + 4) }}
    />
  )
}
