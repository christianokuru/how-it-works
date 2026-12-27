/**
 * The physics behind the electricity lessons.
 * A torch: cells, a switch, one metre of copper wire and a bulb with a thin tungsten wire.
 *
 * No drawing and no page code in here. Everything is in SI units (metres, seconds, amperes, kelvin).
 * We choose the torch. The rest follows from it and from the measured values of copper and tungsten.
 * The bulb is a typical small one, not a copy of one real bulb.
 */
import { COPPER_ELECTRONS, HOT_TUNGSTEN, METALS } from './metals'
import type { Metal } from './metals'

// ---------- nature

const ELECTRON_CHARGE = 1.602177e-19
const ELECTRON_MASS = 9.10938e-31
const STEFAN_BOLTZMANN = 5.670374e-8
const PLANCK = 6.62607e-34
const BOLTZMANN = 1.380649e-23
const LIGHT_SPEED = 2.997925e8

/** 20 °C. */
export const ROOM = 293
const ZERO_CELSIUS = 273
export const toCelsius = (kelvin: number) => kelvin - ZERO_CELSIUS
export const toKelvin = (celsius: number) => celsius + ZERO_CELSIUS

// ---------- the torch we chose

export const CELL_VOLTS = 1.5
export const WIRE = { length: 1, area: 1e-6 } as const
/** What the bulb was made for. */
export const BULB = { volts: 3, amperes: 0.30, temperature: 2500 } as const

/** Copper atoms side by side in one millimetre. */
export const ATOMS_PER_MILLIMETRE = 1e-3 / METALS.copper.spacing

// ---------- resistance

/** Ohm metres. This straight line is only a good guide: far above 20 °C, real metals bend away from it a little. */
export const resistivityOf = (metal: Metal, temperature = ROOM) =>
  METALS[metal].resistivity * (1 + METALS[metal].heatEffect * (temperature - ROOM))

export interface Wire {
  metal: Metal
  /** Metres. */
  length: number
  /** Square metres. */
  area: number
  /** Kelvin. */
  temperature?: number
}

/** R = ρL ÷ A, in ohms. */
export const resistanceOf = ({ metal, length, area, temperature }: Wire) => resistivityOf(metal, temperature) * length / area

const wireResistance = resistanceOf({ metal: 'copper', ...WIRE })

/** How long and thin the bulb's wire must be to reach its temperature with exactly this push and current. */
export const FILAMENT = (() => {
  const resistance = BULB.volts / BULB.amperes
  const heatPerArea = HOT_TUNGSTEN.emissivity * STEFAN_BOLTZMANN * (BULB.temperature ** 4 - ROOM ** 4)
  const surface = BULB.volts * BULB.amperes / heatPerArea
  const radius = Math.cbrt(surface * HOT_TUNGSTEN.resistivity / (2 * Math.PI ** 2 * resistance))
  const length = surface / (2 * Math.PI * radius)
  const area = Math.PI * radius ** 2
  return { resistance, surface, radius, length, area, mass: HOT_TUNGSTEN.density * area * length }
})()

const filamentResistance = (temperature: number) =>
  FILAMENT.resistance * (temperature / BULB.temperature) ** HOT_TUNGSTEN.resistancePower

/** Watts the hot wire sends out as heat and light. */
const radiated = (temperature: number) =>
  HOT_TUNGSTEN.emissivity * STEFAN_BOLTZMANN * FILAMENT.surface * (temperature ** 4 - ROOM ** 4)

// ---------- the circuit

/** A cell the right way round pushes forward, and a turned one pushes back. */
export type Cell = 1 | -1

/** What the cells push with together, in volts. Below zero means the other way round the loop. */
export const pushOf = (cells: readonly Cell[]) => cells.reduce<number>((volts, way) => volts + way * CELL_VOLTS, 0)

/** The circuit at one moment. */
export interface Flow {
  /** Amperes. Below zero means the other way round the loop. */
  current: number
  /** The bulb's wire, in kelvin. */
  temperature: number
  /** Watts turned into heat in the bulb's wire. */
  bulbHeat: number
  /** Watts turned into heat in the rest of the loop. */
  wireHeat: number
}

/**
 * What flows through the loop with this push while the bulb's wire is this hot. A gap anywhere means a push of 0.
 * `rest` is the resistance of everything in the loop except the bulb, in ohms.
 */
export function flowAt(volts: number, temperature: number, rest = wireResistance): Flow {
  const resistance = filamentResistance(temperature)
  const current = volts / (resistance + rest)
  return { current, temperature, bulbHeat: current ** 2 * resistance, wireHeat: current ** 2 * rest }
}

/** The bulb settles where it sends out exactly as much heat as the current makes. */
export function steadyFlow(volts: number, rest = wireResistance): Flow {
  let cold = ROOM
  let hot = 4000
  for (let step = 0; step < 60; step++) {
    const middle = (cold + hot) / 2
    if (flowAt(volts, middle, rest).bulbHeat > radiated(middle)) cold = middle
    else hot = middle
  }
  return flowAt(volts, volts === 0 ? ROOM : cold, rest)
}

/** The bulb heats up so fast that longer steps would overshoot. */
const LONGEST_STEP = 2e-5

/** How hot the bulb's wire is a little later. */
export function warm(volts: number, temperature: number, seconds: number, rest = wireResistance): number {
  const steps = Math.ceil(seconds / LONGEST_STEP)
  let now = temperature
  for (let step = 0; step < steps; step++) {
    const gained = (flowAt(volts, now, rest).bulbHeat - radiated(now)) * seconds / steps
    now += gained / (FILAMENT.mass * HOT_TUNGSTEN.heatCapacity(now))
  }
  return now
}

// ---------- counting the flow

/** Coulombs that pass one place. */
export const chargePassed = (current: number, seconds: number) => current * seconds
export const electronsIn = (coulombs: number) => coulombs / ELECTRON_CHARGE

/** Metres a second that the whole crowd of electrons moves along the copper wire. */
export const driftSpeed = (current: number) => current / (COPPER_ELECTRONS.density * WIRE.area * ELECTRON_CHARGE)

/** One electron's life in the copper, from the Drude model. */
export const electronLife = (() => {
  const betweenBumps = ELECTRON_MASS / (COPPER_ELECTRONS.density * ELECTRON_CHARGE ** 2 * METALS.copper.resistivity)
  return {
    speed: COPPER_ELECTRONS.speed,
    /** Seconds from one bump to the next. */
    betweenBumps,
    /** The same, counted in atoms it passes. */
    atomsBetweenBumps: betweenBumps * COPPER_ELECTRONS.speed / METALS.copper.spacing,
    freePerCubicMillimetre: COPPER_ELECTRONS.density * 1e-9,
  }
})()

/** The drift again, but from the push on one electron: it speeds up until it bumps, then starts again. */
export function driftFromPush(current: number) {
  const field = current * wireResistance / WIRE.length
  return ELECTRON_CHARGE * field / ELECTRON_MASS * electronLife.betweenBumps
}

// ---------- the push running round the loop

/** Metres a second, as in a typical cable: two thirds of the speed of light. */
export const PUSH_SPEED = 2e8
/** The push leaves the switch both ways at once, so it only has to cover half the loop. */
export const pushMeetsAfter = WIRE.length / 2 / PUSH_SPEED
/** How much of the loop feels the push, from 0 to 1. */
export const pushReached = (seconds: number) => Math.max(0, Math.min(1, seconds / pushMeetsAfter))

// ---------- the socket

/** Full swings a second. */
export const SOCKET_HERTZ = 50
const TURN = 2 * Math.PI * SOCKET_HERTZ

/** The push of a socket at one moment, from -1 to 1. */
export const socketPush = (seconds: number) => Math.sin(TURN * seconds)

/** Metres an electron is from the middle of its swing. The current is given the usual way, as its average heating effect. */
export const socketShift = (current: number, seconds: number) =>
  -driftSpeed(current * Math.SQRT2) / TURN * Math.cos(TURN * seconds)

// ---------- heat and light

/** How far an atom shakes from its place, as a share of the distance to its neighbour (Debye model). */
export function shakeOf(temperature: number, metal: Metal = 'copper') {
  const { atomMass, debyeTemperature, spacing } = METALS[metal]
  const reduced = PLANCK / (2 * Math.PI)
  return Math.sqrt(9 * reduced ** 2 * temperature / (atomMass * BOLTZMANN * debyeTemperature ** 2)) / spacing
}

/** How hot a wire gets when all its heat leaves as light and heat rays, in kelvin. Moving air would cool it more. */
export const temperatureOfHeater = (watts: number, surface: number, emissivity: number) =>
  (watts / (emissivity * STEFAN_BOLTZMANN * surface) + ROOM ** 4) ** 0.25

/** The light a glowing wire sends out at one wavelength (Planck's law). Only good for comparing. */
const lightAt = (wavelength: number, temperature: number) =>
  wavelength ** -5 / (Math.exp(PLANCK * LIGHT_SPEED / (wavelength * BOLTZMANN * temperature)) - 1)

/** How bright the wire looks to a human eye, which sees green best. */
function lookOf(temperature: number) {
  let seen = 0
  for (let wavelength = 400e-9; wavelength <= 700e-9; wavelength += 10e-9) {
    const eye = Math.exp(-0.5 * ((wavelength - 555e-9) / 42e-9) ** 2)
    seen += eye * lightAt(wavelength, temperature)
  }
  return seen
}
const fullLook = lookOf(BULB.temperature)

/** How bright the bulb looks: 1 is what it was made for. */
export const brightnessOf = (temperature: number) => lookOf(temperature) / fullLook

/** The bulb's colour as red, green and blue from 0 to 1. Cooler is redder. */
export function glowColour(temperature: number): [red: number, green: number, blue: number] {
  const parts = [610e-9, 550e-9, 465e-9].map(wavelength => lightAt(wavelength, temperature) / lightAt(wavelength, 6500))
  const strongest = Math.max(...parts)
  return parts.map(part => part / strongest) as [number, number, number]
}
