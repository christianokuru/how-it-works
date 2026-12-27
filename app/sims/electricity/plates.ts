/**
 * Two plates and the ions between them, few enough to watch. In picture units, by the same rules as cell.ts.
 * An atom goes into the liquid, or an ion lands, more or less often as the plate's charge pulls against the metal's own urge
 * (Butler-Volmer). So the push isn't put in: it grows until both happen equally often.
 */
import { PLATES, SHAKING_VOLTS } from './cell'

export type Side = 'minus' | 'plus'
export type IonKind = 'zinc' | 'copper' | 'sulfate'
export const SIDES = ['minus', 'plus'] as const

/** The surfaces of the plates are this far from the wall in the middle. */
export const PLATE_AT = 5
export const HALF_HEIGHT = 3
export const HALF_DEPTH = 2
/** Seconds a plate needs to go into the liquid. */
export const DIP_SECONDS = 0.8
/** Atoms on the face of a plate. */
export const ROWS = 6
export const COLUMNS = 4
export const LAYERS = 3
/** Ions of each kind that belong on each side. */
const PLENTY = 10

/** Ions of the other metal that can stay near a plate. */
const MOST_STRANGERS = 4

/** Volts that one electron too many or too few makes on such a tiny plate. */
export const VOLTS_EACH = 0.02
/** Volts that one charge too many makes in the liquid. */
const LIQUID_VOLTS_EACH = 0.04
/** How often a settled plate swaps an atom for an ion, each second, and how much faster that can get. */
const SWAPS = 0.4
const FASTEST = 5
/** Volts it takes to move one electron a second through the picture's wire. */
const WIRE_RESISTS = 0.5
/** Ions that cross the wall each second for each volt between the two liquids. */
const CROSSINGS = 10
/** A charger pushes harder than the cell, the other way. */
export const CHARGER_VOLTS = 2.05

const JITTER = 1.3
const GRIP = 3
const GLIDE = 4
const REACH = 2
const PULL = 0.22
const LONGEST_STEP = 1 / 40

export interface Ion {
  kind: IonKind
  side: Side
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  /** Where it is heading, when it lands or crosses. */
  goal: { x: number, y: number, z: number, site: number | null } | null
  /** Grows from 0 to 1 when it drifts into the picture. */
  size: number
}

export interface Conditions {
  /** Which plates are in the liquid. */
  dipped: Record<Side, boolean>
  /** A wire joins the plates. */
  wired: boolean
  charging: boolean
  /** Ions can go through the wall. */
  open: boolean
  /** Copper ions that are left, where 1 is a new cell. */
  copperLeft: number
}

export type Plates = ReturnType<typeof createPlates>
const metalOf: Record<Side, 'zinc' | 'copper'> = { minus: 'zinc', plus: 'copper' }
const wayOf: Record<Side, number> = { minus: -1, plus: 1 }
const other: Record<Side, Side> = { minus: 'plus', plus: 'minus' }

/** Where an atom of a plate is: its site on the face, and how many atoms are under it. */
export const siteAt = (site: number) => ({ y: (site % ROWS - (ROWS - 1) / 2), z: Math.floor(site / ROWS) - (COLUMNS - 1) / 2 })

export function createPlates(random: () => number = Math.random) {
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  const between = (from: number, to: number) => from + (to - from) * random()

  let ions: Ion[] = []
  /** Electrons that are missing on each plate. Below zero there are too many. */
  const charge: Record<Side, number> = { minus: 0, plus: 0 }
  /** The net charge of each half of the liquid. */
  const liquid: Record<Side, number> = { minus: 0, plus: 0 }
  /** Atoms on every site, and how far the plate still has to slide after a layer was added or taken away. */
  const heights: Record<Side, number[]> = { minus: [], plus: [] }
  const slide: Record<Side, number> = { minus: 0, plus: 0 }
  const left: Record<Side, number> = { minus: 0, plus: 0 }
  const landed: Record<Side, number> = { minus: 0, plus: 0 }
  let crossed = 0
  let throughWire = 0
  let wireShare = 0

  function addIon(kind: IonKind, side: Side, at?: { x: number, y: number, z: number }) {
    const way = wayOf[side]
    const place = at ?? { x: way * between(0.6, PLATE_AT - 0.7), y: between(-HALF_HEIGHT, HALF_HEIGHT), z: between(-HALF_DEPTH, HALF_DEPTH) }
    ions.push({ kind, side, ...place, vx: at ? -way * 2 : 0, vy: 0, vz: 0, goal: null, size: at ? 1 : 0 })
  }

  function reset() {
    ions = []
    crossed = throughWire = wireShare = 0
    for (const side of SIDES) {
      charge[side] = liquid[side] = slide[side] = left[side] = landed[side] = 0
      heights[side] = Array.from({ length: ROWS * COLUMNS }, () => LAYERS)
      for (let i = 0; i < PLENTY; i++) {
        addIon(metalOf[side], side)
        addIon('sulfate', side)
      }
    }
    for (const ion of ions) ion.size = 1
  }

  const floating = (kind: IonKind, side: Side) => ions.filter(ion => ion.kind === kind && ion.side === side && !ion.goal)
  /** Ions that aren't just there to balance the plate's own charge. */
  const spare = (side: Side) => floating(metalOf[side], side).length + charge[side] / 2
  const liquidVolts = (side: Side) => LIQUID_VOLTS_EACH * (liquid[side] + charge[side])
  const plateVolts = (side: Side) => liquidVolts(side) + VOLTS_EACH * charge[side]
  const volts = () => plateVolts('plus') - plateVolts('minus')

  /** An atom leaves the plate as an ion. Its two electrons stay. */
  function letGo(side: Side) {
    const tallest = Math.max(...heights[side])
    const sites = heights[side].flatMap((height, site) => height === tallest ? [site] : [])
    const site = sites[Math.floor(random() * sites.length)]!
    const { y, z } = siteAt(site)
    addIon(metalOf[side], side, { x: surfaceAt(side, site), y, z })
    heights[side][site]!--
    charge[side] -= 2
    liquid[side] += 2
    left[side]++
    keepThick(side)
  }

  /** The nearest ion heads for the plate and takes two electrons from it. */
  function land(side: Side) {
    const metal = metalOf[side]
    const [ion] = floating(metal, side).sort((a, b) => wayOf[side] * (b.x - a.x))
    if (!ion) return
    const lowest = Math.min(...heights[side])
    const sites = heights[side].flatMap((height, site) => height === lowest ? [site] : [])
    const away = (site: number) => Math.hypot(siteAt(site).y - ion.y, siteAt(site).z - ion.z)
    const site = sites.reduce((best, next) => away(next) < away(best) ? next : best)
    ion.goal = { x: surfaceAt(side, site) - wayOf[side] * 0.4, ...siteAt(site), site }
    charge[side] += 2
    liquid[side] -= 2
    landed[side]++
  }

  /** The middle of the last atom on a site. */
  const surfaceAt = (side: Side, site: number) => wayOf[side] * (PLATE_AT + LAYERS - heights[side][site]!) + slide[side]

  /** The picture shows only the skin of a plate, so it slides along as the plate gets thinner or thicker. */
  function keepThick(side: Side) {
    const layers = heights[side]
    const change = Math.max(...layers) < LAYERS ? 1 : Math.min(...layers) > LAYERS ? -1 : 0
    if (!change) return
    heights[side] = layers.map(height => height + change)
    slide[side] += wayOf[side] * change
  }

  function react(side: Side, seconds: number) {
    const urge = (VOLTS_EACH * charge[side] - PLATES[metalOf[side]].potential) / SHAKING_VOLTS
    const leaving = SWAPS * Math.min(FASTEST, Math.exp(urge))
    const landing = SWAPS * Math.min(FASTEST, Math.exp(-urge) * Math.max(0, spare(side)) / PLENTY)
    if (random() < leaving * seconds) letGo(side)
    if (random() < landing * seconds) land(side)
  }

  /** A plus ion goes one way through the wall, or a minus ion the other way. Both carry the current. */
  function cross(seconds: number) {
    const pull = liquidVolts('minus') - liquidVolts('plus')
    if (random() >= Math.abs(pull) * CROSSINGS * seconds) return
    const [from, to] = pull > 0 ? ['minus', 'plus'] as const : ['plus', 'minus'] as const
    const [kind, side, way] = random() < 0.5 && from === 'minus' ? ['zinc', from, to] as const : ['sulfate', to, from] as const
    const [ion] = floating(kind, side).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))
    if (!ion) return
    ion.goal = { x: wayOf[way] * 0.9, y: ion.y, z: ion.z, site: null }
    ion.side = way
    const charges = kind === 'sulfate' ? -2 : 2
    liquid[side] -= charges
    liquid[way] += charges
    crossed++
  }

  function runWire(seconds: number, charging: boolean) {
    const flow = (volts() - (charging ? CHARGER_VOLTS : 0)) / WIRE_RESISTS
    throughWire += flow * seconds
    wireShare += flow * seconds
    const whole = Math.trunc(wireShare)
    wireShare -= whole
    charge.minus += whole
    charge.plus -= whole
  }

  /** The picture is a small part of a bigger glass, so ions drift in from the rest of it, and out again. Always one of each. */
  function mixWithTheRest(side: Side, share: number) {
    const metals = floating(metalOf[side], side)
    const sulfates = floating('sulfate', side)
    const strangers = floating(metalOf[other[side]], side)
    // Zinc ions that came through the wall drift on, each with a partner.
    if (strangers.length > MOST_STRANGERS && sulfates.length) {
      const gone = new Set([strangers[0], sulfates.at(-1)])
      ions = ions.filter(ion => !gone.has(ion))
      return
    }
    const missing = PLENTY * share - spare(side)
    if (missing >= 2) {
      addIon(metalOf[side], side)
      addIon('sulfate', side)
    }
    else if (missing <= -2 && metals.length && sulfates.length) {
      const gone = new Set([metals.at(-1), sulfates.at(-1)])
      ions = ions.filter(ion => !gone.has(ion))
    }
  }

  function moveIon(ion: Ion, seconds: number) {
    ion.size = Math.min(1, ion.size + seconds * 2)
    if (ion.goal) {
      const { x, y, z, site } = ion.goal
      const [dx, dy, dz] = [x - ion.x, y - ion.y, z - ion.z]
      const distance = Math.hypot(dx, dy, dz)
      const step = GLIDE * seconds
      if (distance > step) {
        ion.x += dx / distance * step
        ion.y += dy / distance * step
        ion.z += dz / distance * step
        return
      }
      ion.goal = null
      if (site === null) return
      heights[ion.side][site]!++
      keepThick(ion.side)
      ions = ions.filter(one => one !== ion)
      return
    }
    const kick = Math.sqrt(2 * GRIP * seconds) * JITTER
    const near = Math.max(0, 1 - (PLATE_AT - Math.abs(ion.x)) / REACH)
    // Unlike charges pull together, so the ions a plate has let go stay close to it.
    const pull = -(ion.kind === 'sulfate' ? -1 : 1) * charge[ion.side] * wayOf[ion.side] * PULL * near
    ion.vx += (pull - GRIP * ion.vx) * seconds + kick * bell()
    ion.vy += -GRIP * ion.vy * seconds + kick * bell()
    ion.vz += -GRIP * ion.vz * seconds + kick * bell()
    const way = wayOf[ion.side]
    const x = way * (ion.x + ion.vx * seconds)
    const [nearest, furthest] = [0.5, PLATE_AT - 0.75]
    if (x < nearest || x > furthest) ion.vx *= -1
    ion.x = way * Math.max(nearest, Math.min(furthest, x))
    ion.y = keep(ion, 'vy', ion.y + ion.vy * seconds, HALF_HEIGHT - 0.2)
    ion.z = keep(ion, 'vz', ion.z + ion.vz * seconds, HALF_DEPTH)
  }

  function keep(ion: Ion, speed: 'vy' | 'vz', at: number, edge: number) {
    if (Math.abs(at) > edge) ion[speed] *= -1
    return Math.max(-edge, Math.min(edge, at))
  }

  function step(seconds: number, { dipped, wired, charging, open, copperLeft }: Conditions) {
    for (const side of SIDES) {
      if (dipped[side]) react(side, seconds)
      mixWithTheRest(side, side === 'plus' ? copperLeft : 1)
      slide[side] *= Math.exp(-seconds * 1.5)
    }
    if (wired && dipped.minus && dipped.plus) runWire(seconds, charging)
    if (open) cross(seconds)
    for (const ion of ions) moveIon(ion, seconds)
  }

  reset()
  return {
    get ions() { return ions },
    heights, slide, charge, left, landed,
    get crossed() { return crossed },
    /** Electrons that went through the wire. Below zero they went back. */
    get throughWire() { return throughWire },
    /** How hard the plates push electrons round, in volts. */
    get volts() { return volts() },
    /** How hard one plate pulls electrons in, next to the liquid it stands in. */
    voltsOf: (side: Side) => VOLTS_EACH * charge[side],
    surfaceAt, reset,

    move(seconds: number, conditions: Conditions) {
      const steps = Math.max(1, Math.ceil(seconds / LONGEST_STEP))
      for (let i = 0; i < steps; i++) step(seconds / steps, conditions)
    },
  }
}
