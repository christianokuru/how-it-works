/**
 * Tiny magnets on a grid, each holding on to its neighbours. Nobody tells them what to do together:
 * patches, a nail that turns into a magnet, and the loss of it all in the heat come out by themselves.
 * This is the "Heisenberg model" of iron, in units where one hold is 1. No DOM, no three.js, no Vue.
 */
export interface NeedleOptions {
  size: readonly [number, number, number]
  /** The grid goes on past its edges, so it acts like the middle of something bigger. */
  endless?: boolean
  /** How much needles like to point along the rows of atoms. */
  grain?: number
  /** Keeps needles in the plane of a thin slice. */
  flat?: number
  /** How much a magnet's own ends work against it. */
  selfPush?: number
  /** The share of places taken by something that isn't magnetic. Patches get stuck on them. */
  stuck?: number
  random?: () => number
}

/** Iron stops being magnetic here, in °C. Measured. */
export const IRON_LIMIT = 770
const LIMIT = IRON_LIMIT + 273
/** Where an endless grid like ours stops lining up, for a hold of 1. */
const GRID_LIMIT = 1.443
/** Real atoms wobble less when they are cold than needles on a grid do. This is iron's measured correction (Evans and others, 2015). */
const COLD_CORRECTION = 2.876
/** How much the needles shake at this many °C. */
export const shakingAt = (celsius: number) => GRID_LIMIT * (Math.max(0, celsius + 273) / LIMIT) ** COLD_CORRECTION

const STEP = 0.04

export type Needles = ReturnType<typeof createNeedles>

export function createNeedles({ size, endless = false, grain = 0, flat = 0, selfPush = 0, stuck = 0, random = Math.random }: NeedleOptions) {
  const [wide, high, deep] = size
  const count = wide * high * deep
  const at = new Float32Array(count * 3)
  const next = new Float32Array(count * 3)
  const present = Uint8Array.from({ length: count }, () => random() >= stuck ? 1 : 0)
  const amount = present.reduce((sum, one) => sum + one, 0)
  const total: [number, number, number] = [0, 0, 0]

  const indexOf = (x: number, y: number, z: number) => x + wide * (y + high * z)
  const placeOf = (index: number) => [index % wide, Math.floor(index / wide) % high, Math.floor(index / wide / high)] as const
  const neighbours = Array.from({ length: count }, (_, index) => {
    const [x, y, z] = placeOf(index)
    const found: number[] = []
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const) {
      const [nx, ny, nz] = [x + dx, y + dy, z + dz]
      const isIn = nx >= 0 && nx < wide && ny >= 0 && ny < high && nz >= 0 && nz < deep
      if (!isIn && !endless) continue
      const neighbour = indexOf((nx + wide) % wide, (ny + high) % high, (nz + deep) % deep)
      if (present[neighbour]) found.push(neighbour)
    }
    return found
  })

  /** Pairs of random numbers that follow the bell curve. */
  let spare: number | null = null
  const bell = () => {
    if (spare !== null) {
      const value = spare
      spare = null
      return value
    }
    const r = Math.sqrt(-2 * Math.log(1 - random()))
    const angle = 2 * Math.PI * random()
    spare = r * Math.sin(angle)
    return r * Math.cos(angle)
  }

  function add() {
    total[0] = total[1] = total[2] = 0
    for (let i = 0; i < count; i++) {
      if (!present[i]) continue
      for (let k = 0; k < 3; k++) total[k]! += at[i * 3 + k]! / amount
    }
  }

  function step(field: number, shaking: number) {
    const kick = Math.sqrt(2 * shaking * STEP)
    for (let i = 0; i < count; i++) {
      if (!present[i]) continue
      const [x, y, z] = [at[i * 3]!, at[i * 3 + 1]!, at[i * 3 + 2]!]
      // What turns a needle: the magnet outside, the whole piece, the rows of atoms, and its neighbours.
      let fx = field - selfPush * total[0] + grain * 4 * x ** 3
      let fy = -selfPush * total[1] + grain * 4 * y ** 3
      let fz = -flat * z + grain * 4 * z ** 3
      for (const other of neighbours[i]!) {
        fx += at[other * 3]!
        fy += at[other * 3 + 1]!
        fz += at[other * 3 + 2]!
      }
      const along = fx * x + fy * y + fz * z
      const nx = x + STEP * (fx - along * x) + kick * bell()
      const ny = y + STEP * (fy - along * y) + kick * bell()
      const nz = z + STEP * (fz - along * z) + kick * bell()
      const length = Math.hypot(nx, ny, nz) || 1
      next[i * 3] = nx / length
      next[i * 3 + 1] = ny / length
      next[i * 3 + 2] = nz / length
    }
    at.set(next)
    add()
  }

  let waiting = 0
  const needles = {
    size, count, at, present, placeOf,
    /** The average of all needles: which way the whole piece points, and how strongly. */
    total,

    /** Every needle points anywhere, as in very hot iron. */
    shuffle() {
      for (let i = 0; i < count; i++) {
        if (!present[i]) continue
        const up = 2 * random() - 1
        const angle = 2 * Math.PI * random()
        const flatPart = Math.sqrt(1 - up * up)
        at.set([flatPart * Math.cos(angle), flatPart * Math.sin(angle), up], i * 3)
      }
      add()
    },

    /** All needles point to the right, or to the left. */
    align(way: 1 | -1 = 1) {
      for (let i = 0; i < count; i++) at.set(present[i] ? [way, 0, 0] : [0, 0, 0], i * 3)
      add()
    },

    /** Turns one needle the wrong way. */
    flip(index: number) {
      for (let k = 0; k < 3; k++) at[index * 3 + k]! *= -1
      add()
    },

    /** Lets time pass. One unit is about how long a needle needs to follow its neighbours. */
    move(time: number, field: number, shaking: number) {
      waiting += time
      while (waiting >= STEP) {
        waiting -= STEP
        step(field, shaking)
      }
    },
  }
  needles.align()
  return needles
}
