/** What slides on the table: a bar magnet in the visitor's hand, and a nail or a second magnet that moves by itself. Millimetres. No DOM, no three.js, no Vue. */
import { forceBetween, MAGNET } from './field'
import type { Vector } from './field'
import { massOf, pullOn } from './nail'
import type { NailMetal } from './nail'

/** The thing in front of our magnet. A second magnet can have the like end in front. */
export type Body = { kind: 'nail', metal: NailMetal } | { kind: 'magnet', same: boolean }

/** The gap at the start. */
export const START_GAP = 45
/** The visitor can push the magnet this far. */
export const FURTHEST = START_GAP
/** Paint and rough edges keep two things at least this far apart. */
const TOUCHING = 0.3
/** Metal on a smooth table. A typical value. */
const FRICTION = 0.3
const GRAVITY = 9.8
/** A jump takes a few hundredths of a second, so it is shown this many times slower. */
export const SLOWER = 10
/** How fast the hand moves, in millimetres a second. */
const HAND = 90
const STEP = 0.0002
/** The end of the table. */
const EDGE = 90

const magnetMass = MAGNET.length * MAGNET.side ** 2 * MAGNET.density
const massOfBody = (body: Body) => body.kind === 'magnet' ? magnetMass : massOf(body.metal)
/** The table holds a resting thing back with up to this force, in newtons. */
export const frictionOn = (body: Body) => FRICTION * GRAVITY * massOfBody(body)

/** Forces take many sums, so they are worked out once for a row of gaps, and read off in between. */
const GAPS = Array.from({ length: 48 }, (_, i) => TOUCHING * (200 / TOUCHING) ** (i / 47))
const tables = new Map<string, number[]>()
export function pullAt(body: Body, gap: number): number {
  const key = body.kind === 'magnet' ? 'magnet' : body.metal
  let table = tables.get(key)
  if (!table) {
    table = GAPS.map(place => body.kind === 'magnet' ? forceBetween(place / 1000, false) : pullOn(body.metal, place / 1000))
    tables.set(key, table)
  }
  const at = Math.max(0, Math.min(46.999, Math.log(Math.max(gap, TOUCHING) / TOUCHING) / Math.log(200 / TOUCHING) * 47))
  const before = Math.floor(at)
  const pull = table[before]! + (table[before + 1]! - table[before]!) * (at - before)
  // Turning a magnet round turns its force round, and nothing else.
  return body.kind === 'magnet' && body.same ? -pull : pull
}

/** The gap at which the thing starts to move by itself. */
export function movesAt(body: Body) {
  let gap = 200
  while (gap > TOUCHING && Math.abs(pullAt(body, gap)) < frictionOn(body)) gap -= 0.1
  return gap
}

/** Where the walking compass is, in metres. It walks an oval round the magnet. */
export const walkedTo = (turns: number): Vector => [0.046 * Math.cos(turns * 2 * Math.PI), 0, 0.03 * Math.sin(turns * 2 * Math.PI)]

export type Table = ReturnType<typeof createTable>

export function createTable() {
  /** Where the hand wants the magnet. Places are measured from where the thing starts. */
  let hand = -START_GAP
  let speed = 0

  const table = {
    /** The end of the magnet, and the near end of the thing in front of it. */
    magnet: -START_GAP,
    thing: 0,
    get gap() { return table.thing - table.magnet },

    reset(moved = 0) {
      hand = table.magnet = moved - START_GAP
      table.thing = speed = 0
    },

    /** The hand moves the magnet this far from where it started. */
    slideTo(moved: number) {
      hand = moved - START_GAP
    },

    /** Lets time pass. A thing that is held can't slide. */
    move(seconds: number, body: Body, held: boolean) {
      const before = table.magnet
      const reach = HAND * seconds
      table.magnet += Math.max(-reach, Math.min(reach, hand - table.magnet))
      const least = table.magnet + TOUCHING
      if (held) {
        table.magnet = Math.min(table.magnet, table.thing - TOUCHING)
        return
      }
      const friction = frictionOn(body)
      // It touched the magnet, and the magnet holds it harder than the table does.
      if (table.thing - before <= TOUCHING + 0.001 && pullAt(body, TOUCHING) > friction) {
        table.thing = least
        speed = 0
        return
      }
      const mass = massOfBody(body)
      for (let time = 0; time < seconds / SLOWER; time += STEP) {
        const pull = pullAt(body, table.gap)
        if (speed === 0 && Math.abs(pull) <= friction) break
        const slowing = Math.sign(speed || -pull) * friction
        const next = speed + (-pull - slowing) / mass * STEP
        // Friction can stop a thing, but it can't turn it round.
        speed = speed !== 0 && Math.sign(next) !== Math.sign(speed) && Math.abs(pull) <= friction ? 0 : next
        table.thing += speed * STEP * 1000
        if (table.thing <= least) break
      }
      if (table.thing <= least) {
        table.thing = least
        speed = 0
      }
      if (table.thing > EDGE) {
        table.thing = EDGE
        speed = 0
      }
    },
  }
  return table
}
