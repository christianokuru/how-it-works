/**
 * The chemistry that makes a cell push. No DOM, no three.js, no Vue. SI units, unless a name says otherwise.
 * Our cell is a Daniell cell in glass: two metal plates, each in water with its own ions, and a clay wall in between.
 */
import { steadyFlow } from './engine'

/** Coulombs in one mole of electrons. */
export const FARADAY = 96_485
const GAS_CONSTANT = 8.314
/** The temperature the measured values belong to, in kelvin. */
const MEASURED_AT = 298.15
/** Volts that heat's random shaking is worth, for one electron. */
export const SHAKING_VOLTS = GAS_CONSTANT * MEASURED_AT / FARADAY

/** Standard electrode potentials: how much each metal pulls electrons in, next to hydrogen, in volts. Low ones let go. */
export const PLATES = {
  zinc: { name: 'Zinc', potential: -0.76, gramsPerMole: 65.38 },
  iron: { name: 'Iron', potential: -0.44, gramsPerMole: 55.85 },
  copper: { name: 'Copper', potential: 0.34, gramsPerMole: 63.55 },
  silver: { name: 'Silver', potential: 0.80, gramsPerMole: 107.87 },
} as const
export type Plate = keyof typeof PLATES

/** Our glass cell. */
export const JAR = {
  /** Square metres of plate in the liquid: 10 cm by 10 cm. */
  area: 0.01,
  /** Metres between the plates. */
  gap: 0.04,
  /** Moles of ions at each plate when the cell is new: half a litre with 1 mole in each litre. */
  ions: 0.5,
  /** Grams of the zinc plate when it's new: 1 mm thick. */
  zincGrams: 71.4,
}
/** Siemens a metre. A typical value for this much copper or zinc sulfate in water. The clay wall is left out. */
const LIQUID_CONDUCTS = 4.2

/** A cell's own resistance, in ohms. */
export const cellResistance = (gap = JAR.gap) => gap / (LIQUID_CONDUCTS * JAR.area)

/** The full push between two plates, in volts. It is below zero when the second plate is the one that lets go. */
export const pushBetween = (minus: Plate, plus: Plate) => PLATES[plus].potential - PLATES[minus].potential

/** The push of our zinc and copper cell when this share of its copper ions is used up (Nernst equation). */
export function pushWhen(spent: number) {
  if (spent >= 1) return 0
  // Every copper ion that lands makes room for one more zinc ion. Each hands over two electrons.
  return Math.max(0, pushBetween('zinc', 'copper') + SHAKING_VOLTS / 2 * Math.log((1 - spent) / (1 + spent)))
}

/** Coulombs a cell can move before its copper ions are gone. All cells in a row carry the same current. */
export const CELL_CHARGE = 2 * FARADAY * JAR.ions

const HOUR = 3600
/** Lights the bulb with a row of cells and writes down, for every hour, how much of the copper ions is used up. */
function runFlat(count: number) {
  const spent = [0]
  while (spent.at(-1)! < 1) {
    const now = spent.at(-1)!
    const { current } = steadyFlow(count * pushWhen(now), count * cellResistance())
    spent.push(Math.min(1, now + current * HOUR / CELL_CHARGE))
  }
  return spent
}
export const THREE_CELLS_SPENT = runFlat(3)
/** Hours that three of our cells can light the bulb. */
export const HOURS_OF_LIGHT = THREE_CELLS_SPENT.length - 1

const molesMoved = (spent: number) => spent * JAR.ions
export const zincLeft = (spent: number) => JAR.zincGrams - molesMoved(spent) * PLATES.zinc.gramsPerMole
export const copperGrown = (spent: number) => molesMoved(spent) * PLATES.copper.gramsPerMole
