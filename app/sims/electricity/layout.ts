/** Where everything in the torch is. The wire is as thick as the piece of copper we go inside, so the camera can fly straight in. */
import type { Point } from '../core/types'

/** The loop's corners, from above, in the direction electrons drift: out of the − end, past the switch and the bulb, to the + end. */
const CORNERS = [[-70, -74], [-70, 0], [70, 0], [70, -74]] as const
const CORNER_RADIUS = 15
const BENDS = 12

export const BATTERY_AT: Point = [0, 4, -74]
export const CELL_LENGTH = 40
export const BULB_AT: Point = [70, 0, -36]
export const LAMP_AT: Point = [70, 25, -36]
export const SWITCH_AT: Point = [-70, 5, -36]
/** The two metal posts of the switch. The lever turns on the first one. */
export const POSTS: readonly [Point, Point] = [[-70, 0, -50], [-70, 0, -22]]
/** The piece of wire that can be cut out. */
export const PIECE_FROM: Point = [-46, 0, 0]
export const PIECE_TO: Point = [-26, 0, 0]
/** The middle of the picture when we go into a cell's liquid. */
export const LIQUID_AT: Point = [BATTERY_AT[0], 6, BATTERY_AT[2]]
/** Glass cells stand in a row where the battery was. Their plates are this far from the middle of the glass. */
const JAR_EVERY = 28
export const JAR_PLATE = 8
/** The top of the plates, above the glass. */
export const JAR_TOP = 21
/** The middles of a row of glass cells, from the − end. */
export const jarsAt = (count: number) => Array.from({ length: count }, (_, i) => BATTERY_AT[0] + (i - (count - 1) / 2) * JAR_EVERY)

/** A torch cell from the middle out: how far each layer reaches. */
export const DRY_LAYERS = { rod: 2.4, mix: 9, paste: 10, can: 11 } as const

/** The wire being tested lies along the front. All of it is two metres long. */
export const TEST_FROM = -50
export const TEST_TO = 50
export const TEST_METRES = 2
/** Where the clip is when it leaves this many metres to test. */
export const testEnd = (metres: number) => TEST_FROM + (TEST_TO - TEST_FROM) * metres / TEST_METRES
export const METERS: readonly [before: Point, after: Point] = [[20, 0, 0], [70, 0, -60]]
/** Places on the wire where a tap means "go inside". */
export const WAYS_IN: readonly Point[] = [-55, -40, -20, 0, 20, 40, 55].map(x => [x, 0, 0])
/** The ends of the battery, where the wire starts and stops. */
export const ENDS: readonly [minus: Point, plus: Point] = [[-44, 4, -74], [44, 4, -74]]

/** The whole loop as many short lines, with round corners. */
const path: Point[] = (() => {
  const points: Point[] = [[0, 0, -74]]
  CORNERS.forEach(([x, z], index) => {
    const before = CORNERS[index - 1] ?? [0, -74]
    const after = CORNERS[index + 1] ?? [0, -74]
    const towards = ([toX, toZ]: readonly [number, number]) => {
      const length = Math.hypot(toX - x, toZ - z)
      return [(toX - x) / length * CORNER_RADIUS, (toZ - z) / length * CORNER_RADIUS] as const
    }
    const [inX, inZ] = towards(before)
    const [outX, outZ] = towards(after)
    for (let bend = 0; bend <= BENDS; bend++) {
      const share = bend / BENDS
      const [start, end] = [(1 - share) ** 2, share ** 2]
      points.push([x + inX * start + outX * end, 0, z + inZ * start + outZ * end])
    }
  })
  points.push([0, 0, -74])
  return points
})()

/** How far along the loop each point of the path is. */
const reached = path.reduce<number[]>((lengths, [x, , z], index) => {
  const before = path[index - 1]
  lengths.push(before ? lengths[index - 1]! + Math.hypot(x - before[0], z - before[2]) : 0)
  return lengths
}, [])
const loopLength = reached.at(-1)!

/** A place on the loop. 0 and 1 are both the middle of the battery. */
export function loopAt(share: number): Point {
  const length = (share - Math.floor(share)) * loopLength
  const next = Math.max(1, reached.findIndex(at => at >= length))
  const [from, to] = [path[next - 1]!, path[next]!]
  const part = (length - reached[next - 1]!) / (reached[next]! - reached[next - 1]!)
  return [from[0] + (to[0] - from[0]) * part, 0, from[2] + (to[2] - from[2]) * part]
}

const SEARCH_STEPS = 2000
/** How far along the loop a place is, from 0 to 1. */
export function shareAt([x, , z]: Point): number {
  let nearest = 0
  let gap = Infinity
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const [atX, , atZ] = loopAt(step / SEARCH_STEPS)
    const distance = Math.hypot(atX - x, atZ - z)
    if (distance >= gap) continue
    gap = distance
    nearest = step / SEARCH_STEPS
  }
  return nearest
}

const switchShare = shareAt(SWITCH_AT)
/** How far a place is from the switch, going the shorter way round: 0 is at the switch and 1 is on the far side. */
export function awayFromSwitch(share: number) {
  const apart = Math.abs(share - switchShare) % 1
  return Math.min(apart, 1 - apart) * 2
}
