/** The space around bar magnets. SI units: metres, teslas, newtons. No DOM, no three.js, no Vue. */
export const MU0 = 4e-7 * Math.PI
export type Vector = readonly [number, number, number]

/** An ordinary ceramic (ferrite) bar magnet from school. Typical values. */
export const MAGNET = { length: 0.05, side: 0.012, remanence: 0.39, density: 4900 } as const

/** A bar along x, from one end to the other. `way` is 1 when its north end is on the right. */
export interface Bar { from: number, to: number, way: 1 | -1 }

const HALF = MAGNET.side / 2
/** Magnetic charge on each square metre of an end. A magnet whose atoms all line up acts as if it had charge only there. */
const END_CHARGE = MAGNET.remanence / MU0
const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const

/** Adds the field of one square end at x = 0, for a charge of 1 on each square metre. This sum is exact. */
function addEnd(into: [number, number, number], x: number, y: number, z: number, charge: number) {
  const strength = MU0 * charge / (4 * Math.PI)
  for (const [i, j] of CORNERS) {
    const u = y + i * HALF
    const v = z + j * HALF
    const r = Math.hypot(x, u, v)
    const sign = i * j * strength
    into[0] += sign * Math.atan2(u * v, x * r)
    into[1] -= sign * Math.log(Math.max(1e-12, v + r))
    into[2] -= sign * Math.log(Math.max(1e-12, u + r))
  }
}

/** The field of some bars at a place outside them. */
export function fieldAt(bars: readonly Bar[], [x, y, z]: Vector): [number, number, number] {
  const field: [number, number, number] = [0, 0, 0]
  for (const { from, to, way } of bars) {
    addEnd(field, x - to, y, z, way * END_CHARGE)
    addEnd(field, x - from, y, z, -way * END_CHARGE)
  }
  return field
}

export const isInside = (bars: readonly Bar[], [x, y, z]: Vector) =>
  Math.abs(y) < HALF && Math.abs(z) < HALF && bars.some(({ from, to }) => x > from && x < to)

/** One bar cut into equal pieces, moved apart. Every piece keeps both of its ends. */
export function cutInto(pieces: number, apart: number): Bar[] {
  const length = MAGNET.length / pieces
  const start = -(MAGNET.length + apart * (pieces - 1)) / 2
  return Array.from({ length: pieces }, (_, i) => {
    const from = start + i * (length + apart)
    return { from, to: from + length, way: 1 }
  })
}

const SAMPLES = 8
/** The force between two of our bars in one line, `gap` apart. Above zero they pull. `same` means that like ends face each other. */
export function forceBetween(gap: number, same: boolean) {
  const first: Bar[] = [{ from: -MAGNET.length, to: 0, way: 1 }]
  const area = (MAGNET.side / SAMPLES) ** 2
  let push = 0
  for (const [x, charge] of [[gap, same ? 1 : -1], [gap + MAGNET.length, same ? -1 : 1]] as const) {
    for (let i = 0; i < SAMPLES; i++) {
      for (let j = 0; j < SAMPLES; j++) {
        const [y, z] = [((i + 0.5) / SAMPLES - 0.5) * MAGNET.side, ((j + 0.5) / SAMPLES - 0.5) * MAGNET.side]
        push += charge * END_CHARGE * area * fieldAt(first, [x, y, z])[0]
      }
    }
  }
  return -push
}

const LINE_STEP = 0.0006
const LONGEST_LINE = 900
/** How far from the middle a line is followed, in metres. */
const EDGE = 0.13

/** Follows the field from a place, in the direction a compass points or against it, until it enters a magnet or leaves the picture. */
export function followLine(bars: readonly Bar[], start: Vector, way: 1 | -1 = 1): Vector[] {
  const line: Vector[] = [start]
  let at = start
  for (let step = 0; step < LONGEST_LINE; step++) {
    const direction = (place: Vector) => {
      const field = fieldAt(bars, place)
      const size = Math.hypot(...field)
      return field.map(part => part / size * way * LINE_STEP) as [number, number, number]
    }
    const half = direction(at)
    const middle: Vector = [at[0] + half[0] / 2, at[1] + half[1] / 2, at[2] + half[2] / 2]
    const full = direction(middle)
    at = [at[0] + full[0], at[1] + full[1], at[2] + full[2]]
    line.push(at)
    if (isInside(bars, at) || Math.hypot(...at) > EDGE) break
  }
  return line
}
