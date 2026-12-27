/** Numbers with their units, the way every electricity lesson writes them. */
import { decimal } from '../core/text'
import { toCelsius } from './engine'

/** 2,225 becomes "2,200", for the text. */
export const roughly = (number: number, step: number) => (Math.round(number / step) * step).toLocaleString('en-GB')
export const amps = (current: number) => `${decimal(Math.abs(current))} A`
/** For sums, where rounding to 0.07 would make the answer look wrong. */
export const fineAmps = (current: number) => `${current.toFixed(3).replace(/0$/, '')} A`
export const volts = (push: number) => `${Math.abs(push).toFixed(1)} V`
/** Three figures are enough: 0.15 Ω, 10.0 Ω, 120 Ω. */
export const ohms = (resistance: number) => `${resistance < 10 ? resistance.toFixed(2) : resistance < 100 ? resistance.toFixed(1) : resistance.toFixed(0)} Ω`
export const celsiusOf = (kelvin: number) => Math.round(toCelsius(kelvin))
export const celsius = (kelvin: number) => `${celsiusOf(kelvin).toLocaleString('en-GB')} °C`
