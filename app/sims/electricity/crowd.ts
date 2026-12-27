/**
 * The free electrons in a short piece of copper wire, as the Drude model sees them:
 * little balls that fly straight, bounce off atoms, and are pushed along by the battery.
 *
 * It is a model to look at. The real drift is billions of times slower than the darting, and real electrons
 * pass about 150 atoms between bumps, so here the push is much stronger and the bumps come much sooner.
 * The rules are real: nothing moves along a path we drew.
 */

/** Everything here is in picture units: 1 is half a side of copper's crystal cube. */
export const NEXT_ATOM = Math.SQRT2
/** Of the piece of copper. The bulb's wire gets a thinner one. */
export const WIRE_RADIUS = 2.75
/** The piece repeats along the wire, so an electron that leaves on one side comes back on the other. */
export const PIECE = 24
export const ATOM_RADIUS = 0.31
export const ELECTRON_RADIUS = 0.11

const TOUCH = ATOM_RADIUS + ELECTRON_RADIUS
/** How fast an electron leaves a bump. */
export const DARTING = 3
/** How much a push of 1 speeds an electron up, each second. */
export const PUSH = 1.35
/** Short enough that no electron jumps through an atom. */
const LONGEST_STEP = 1 / 80

export interface Atom {
  x: number
  y: number
  z: number
  /** Everything the electrons have given it so far. */
  heat: number
}

export interface Electron {
  /** Keeps growing as it goes round, so its whole journey can be measured. */
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  /** How often it has hit an atom. */
  bumps: number
}

export type Crowd = ReturnType<typeof createCrowd>

/** Copper's crystal: atoms at every whole place where the three numbers add up to an even one. */
const isPlace = (i: number, j: number, k: number) => (i + j + k) % 2 === 0
/** The piece repeats, so places one piece apart are the same place. */
const placeKey = (i: number, j: number, k: number) => `${((i % PIECE) + PIECE) % PIECE},${j},${k}`

/** The nearest place in the crystal, whether or not the wire reaches that far. */
function nearestPlace(x: number, y: number, z: number): [number, number, number] {
  const place: [number, number, number] = [Math.round(x), Math.round(y), Math.round(z)]
  if (isPlace(...place)) return place
  // One step along the direction we rounded the most leads to the nearest real place.
  const off = [x - place[0], y - place[1], z - place[2]]
  const furthest = off.reduce((best, gap, axis) => Math.abs(gap) > Math.abs(off[best]!) ? axis : best, 0)
  place[furthest]! += off[furthest]! < 0 ? -1 : 1
  return place
}

function layAtoms(wireRadius: number) {
  const reach = Math.ceil(wireRadius)
  const atoms: Atom[] = []
  for (let x = 0; x < PIECE; x++)
    for (let y = -reach; y <= reach; y++)
      for (let z = -reach; z <= reach; z++)
        if (isPlace(x, y, z) && Math.hypot(y, z) < wireRadius - ATOM_RADIUS) atoms.push({ x, y, z, heat: 0 })
  return atoms
}

/** `random` gives numbers from 0 to 1. A seeded one makes the same crowd every time. */
export function createCrowd(random: () => number = Math.random, wireRadius = WIRE_RADIUS) {
  const atoms = layAtoms(wireRadius)
  /** How close to the middle of an atom an electron has to come to bump. */
  let touch = TOUCH
  const atomAt = new Map(atoms.map(atom => [placeKey(atom.x, atom.y, atom.z), atom]))
  /** The atom an electron at this place touches, if any. */
  const touching = (x: number, y: number, z: number) => {
    const place = nearestPlace(x, y, z)
    const atom = atomAt.get(placeKey(...place))
    if (!atom) return null
    const away = [x - place[0], y - place[1], z - place[2]] as const
    const distance = Math.hypot(...away)
    return distance < touch ? { atom, away, distance } : null
  }

  const createElectron = (): Electron => {
    const x = random() * PIECE
    const radius = (wireRadius - ELECTRON_RADIUS) * Math.sqrt(random())
    const angle = random() * 2 * Math.PI
    const [y, z] = [radius * Math.cos(angle), radius * Math.sin(angle)]
    if (touching(x, y, z)) return createElectron()
    const along = 2 * random() - 1
    const turn = random() * 2 * Math.PI
    const across = Math.sqrt(1 - along ** 2)
    return { x, y, z, vx: DARTING * along, vy: DARTING * across * Math.cos(turn), vz: DARTING * across * Math.sin(turn), bumps: 0 }
  }
  /** One for each atom, as in real copper. */
  const electrons = atoms.map(createElectron)

  let shift = 0
  let drift = 0
  let bumps = 0

  function bounceOffWall(electron: Electron) {
    const limit = wireRadius - ELECTRON_RADIUS
    const radius = Math.hypot(electron.y, electron.z)
    if (radius <= limit) return
    const [ny, nz] = [electron.y / radius, electron.z / radius]
    const outward = electron.vy * ny + electron.vz * nz
    if (outward > 0) {
      electron.vy -= 2 * outward * ny
      electron.vz -= 2 * outward * nz
    }
    electron.y = ny * limit
    electron.z = nz * limit
  }

  function bounceOffAtom(electron: Electron) {
    const hit = touching(electron.x, electron.y, electron.z)
    if (!hit) return
    const { atom, away, distance } = hit
    const [nx, ny, nz] = [away[0] / distance, away[1] / distance, away[2] / distance]
    const outward = electron.vx * nx + electron.vy * ny + electron.vz * nz
    if (outward >= 0) return
    electron.vx -= 2 * outward * nx
    electron.vy -= 2 * outward * ny
    electron.vz -= 2 * outward * nz
    // What it gained from the push goes to the atom. That is how a current makes heat.
    const speed = Math.hypot(electron.vx, electron.vy, electron.vz)
    atom.heat += (speed ** 2 - DARTING ** 2) / 2
    const slower = DARTING / speed
    electron.vx *= slower
    electron.vy *= slower
    electron.vz *= slower
    electron.bumps++
    bumps++
  }

  function moveAll(seconds: number, push: number) {
    let moved = 0
    for (const electron of electrons) {
      const faster = push * PUSH * seconds
      const along = (electron.vx + faster / 2) * seconds
      electron.vx += faster
      electron.x += along
      electron.y += electron.vy * seconds
      electron.z += electron.vz * seconds
      moved += along
      bounceOffWall(electron)
      bounceOffAtom(electron)
    }
    shift += moved / electrons.length
    return moved / electrons.length
  }

  return {
    atoms,
    electrons,
    wireRadius,
    /** How far the whole crowd has moved along the wire, on average. */
    get shift() { return shift },
    /** How fast it moved during the last `move`. */
    get drift() { return drift },

    /** How often electrons have hit an atom, all together. */
    get bumps() { return bumps },

    /**
     * How much the atoms are in the way: 1 stops every electron that touches one, and 0 none.
     * In neat rows electrons slip through as waves, and only shaking or uneven atoms bump them.
     */
    block(share: number) {
      touch = TOUCH * Math.sqrt(share)
    },

    /** Lets time pass. A push of 1 is what two cells give, and below zero is the other way. */
    move(seconds: number, push: number) {
      if (seconds <= 0) return
      const steps = Math.ceil(seconds / LONGEST_STEP)
      let moved = 0
      for (let step = 0; step < steps; step++) moved += moveAll(seconds / steps, push)
      drift = moved / seconds
    },

    /** Starts measuring the shift again from here. */
    measureFromHere() {
      shift = 0
    },
  }
}

/** The share of electrons that are heading towards the + end right now. */
export const shareHeadingForward = ({ electrons }: Pick<Crowd, 'electrons'>) =>
  electrons.filter(({ vx }) => vx > 0).length / electrons.length

/** The number of an electron that is easy to see from the front. */
export function nearestToMiddle({ electrons, wireRadius }: Crowd) {
  const away = electrons.map(({ x, y, z }) => Math.hypot(x, y, z - wireRadius / 2))
  return away.indexOf(Math.min(...away))
}
