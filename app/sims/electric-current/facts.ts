/** Numbers the lesson's text quotes. They all come from the engine. */
import {
  ATOMS_PER_MILLIMETRE, BULB, driftSpeed, electronLife, electronsIn, FILAMENT, pushOf, SOCKET_HERTZ, socketShift, steadyFlow, toCelsius, WIRE,
} from './engine'
import { decimal } from '../core/text'

/** The circuit with one cell, and with two. */
export const oneCell = steadyFlow(pushOf([1]))
export const twoCells = steadyFlow(pushOf([1, 1]))

const billionBillions = (count: number) => (count / 1e18).toFixed(1)
/** 2,225 becomes "2,200", for the text. */
const roughly = (number: number, step: number) => (Math.round(number / step) * step).toLocaleString('en-GB')

export const amps = (current: number) => `${decimal(Math.abs(current))} A`
export const volts = (push: number) => `${Math.abs(push).toFixed(1)} V`
export const celsius = (kelvin: number) => `${Math.round(toCelsius(kelvin)).toLocaleString('en-GB')} °C`

const drift = driftSpeed(twoCells.current)

export const facts = {
  atomsPerMillimetre: Math.round(ATOMS_PER_MILLIMETRE / 1e6),
  dartingKilometres: roughly(electronLife.speed / 1000, 100),
  driftMillimetres: (drift * 1000).toFixed(3),
  driftCentimetresAnHour: Math.round(drift * 3600 * 100),
  hoursRound: Math.floor(WIRE.length / drift / 3600),
  freePerCubicMillimetre: Math.round(electronLife.freePerCubicMillimetre / 1e18),
  atomsBetweenBumps: roughly(electronLife.atomsBetweenBumps, 10),
  electronsInCoulomb: billionBillions(electronsIn(1)),
  electronsASecond: billionBillions(electronsIn(twoCells.current)),
  roomInBulbWire: roughly(WIRE.area / FILAMENT.area, 100),
  bulbCelsius: roughly(toCelsius(twoCells.temperature), 100),
  dimCelsius: roughly(toCelsius(oneCell.temperature), 100),
  /** What the current would be if the bulb's wire didn't change as it gets hotter. */
  twiceOneCell: amps(2 * oneCell.current),
  socketSwing: ((socketShift(BULB.amperes, 0.5 / SOCKET_HERTZ) - socketShift(BULB.amperes, 0)) * 1000).toFixed(4),
} as const
