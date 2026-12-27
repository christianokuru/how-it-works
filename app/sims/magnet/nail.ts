/** A nail next to a bar magnet: how much of a magnet it becomes, and how hard it is pulled. The same rules as field.ts. */
import { fieldAt, MAGNET, MU0 } from './field'

export type NailMetal = 'iron' | 'copper' | 'aluminium'
export const NAIL = { length: 0.04, radius: 0.0015 } as const
const AREA = Math.PI * NAIL.radius ** 2

/** Iron can't get stronger than this: all its atoms line up at 2.15 T. */
const FULL = 2.15 / MU0
/** How easily each metal is magnetised. Iron's is a typical value for a nail; its shape matters far more. The others are measured. */
const EASE: Record<NailMetal, number> = { iron: 1000, copper: -9.6e-6, aluminium: 2.2e-5 }
const DENSITY: Record<NailMetal, number> = { iron: 7870, copper: 8960, aluminium: 2700 }
export const massOf = (metal: NailMetal) => NAIL.length * AREA * DENSITY[metal]

/** The field on the axis of our magnet, this far in front of its end. */
export const inFront = (distance: number) => fieldAt([{ from: -MAGNET.length, to: 0, way: 1 }], [distance, 0, 0])[0]

const PIECES = 24
const PIECE = NAIL.length / PIECES
const ROUNDS = 400

/** The field in the middle of one piece of the nail, from the ends of another piece that is fully lined up. Per unit of its strength. */
const between = Array.from({ length: PIECES }, (_, apart) => {
  const disc = (distance: number) => 0.5 * (1 - Math.abs(distance) / Math.hypot(distance, NAIL.radius))
  // A piece weakens itself with both ends. Seen from outside, its two ends nearly cancel.
  return apart === 0 ? -2 * disc(PIECE / 2) : disc((apart - 0.5) * PIECE) - disc((apart + 0.5) * PIECE)
})

/** How strongly each piece of an iron nail is magnetised when this field reaches it, in amperes per metre. */
export function magnetise(outside: readonly number[]): number[] {
  const strengths = outside.map(() => 0)
  // Every piece feels the magnet and all the other pieces, so we go round until they agree.
  for (let round = 0; round < ROUNDS; round++) {
    let change = 0
    for (let i = 0; i < PIECES; i++) {
      let field = outside[i]! / MU0
      for (let j = 0; j < PIECES; j++) if (j !== i) field += between[Math.abs(i - j)]! * strengths[j]!
      const next = Math.max(-FULL, Math.min(FULL, field / (1 / EASE.iron - between[0]!)))
      change = Math.max(change, Math.abs(next - strengths[i]!))
      strengths[i] = next
    }
    if (change < 1) break
  }
  return strengths
}

export interface NailState {
  /** On the near end, towards the magnet, and on the far end, away from it. In newtons. */
  pull: number
  push: number
  /** The share of its atoms that line up, on average. */
  linedUp: number
}

/** An iron nail that points at the magnet, `gap` metres from it. */
export function ironNailAt(gap: number): NailState {
  const strengths = magnetise(Array.from({ length: PIECES }, (_, i) => inFront(gap + (i + 0.5) * PIECE)))
  let pull = 0
  let push = 0
  // Magnetic charge sits wherever the strength changes: most of it at the two ends.
  for (let i = 0; i <= PIECES; i++) {
    const charge = ((strengths[i - 1] ?? 0) - (strengths[i] ?? 0)) * AREA
    const force = charge * inFront(gap + i * PIECE)
    if (force < 0) pull -= force
    else push += force
  }
  return { pull, push, linedUp: strengths.reduce((sum, strength) => sum + strength, 0) / PIECES / FULL }
}

/** The pull on a nail that hardly reacts. Below zero it is pushed away. */
const weakPull = (metal: NailMetal, gap: number) => EASE[metal] * AREA / (2 * MU0) * (inFront(gap) ** 2 - inFront(gap + NAIL.length) ** 2)

export const pullOn = (metal: NailMetal, gap: number) => {
  if (metal !== 'iron') return weakPull(metal, gap)
  const { pull, push } = ironNailAt(gap)
  return pull - push
}

/** The share of an iron nail's atoms that would line up in the Earth's, or any other, even field. */
export const linedUpIn = (field: number) => magnetise(Array.from({ length: PIECES }, () => field)).reduce((sum, strength) => sum + strength, 0) / PIECES / FULL
