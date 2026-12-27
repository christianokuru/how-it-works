/** What the lesson tells the 3D scene to draw. */
import type { Bar } from './field'
import type { Needles } from './needles'
import type { Body } from './table'

/** Things on a table, patches in a slice of a nail, single atoms, or the whole Earth. */
export type View = 'table' | 'patches' | 'atoms' | 'earth'
/** One compass that walks round, compasses everywhere, or lines that follow them. */
export type Compasses = 'one' | 'many' | 'lines'

export interface Picture {
  view: View
  /** Whole or cut magnets, seen from above. Null when the magnet slides on the table. In metres. */
  bars: readonly Bar[] | null
  /** 1 when the north end of the sliding magnet is on the right. */
  way: 1 | -1
  body: Body | null
  /** Arrows for the pull on the near end of the nail and the push on its far end. */
  forces: { pull: number, push: number } | null
  compasses: Compasses | null
  patches: Needles
  atoms: Needles
  /** The magnet's end next to the slice. `near` goes from 0, far away, to 1, touching. */
  pole: { way: 1 | -1, near: number } | null
  /** Degrees north of the equator. */
  latitude: number
}

/** Changes with every frame. The scene reads it while drawing, so it isn't reactive. */
export interface Live {
  /** The end of the sliding magnet, and the near end of what is in front of it, in millimetres. */
  magnet: number
  thing: number
  /** Where the walking compass is, in turns round the magnet. */
  walked: number
}
