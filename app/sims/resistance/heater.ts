/** An electric heater and its cable. The same current goes through both. */
import { resistanceOf, resistivityOf, ROOM, temperatureOfHeater } from '../electricity/engine'

const WATTS = 1000
const VOLTS = 230
const AREA = 0.2e-6
/** Old nichrome is dark, so it sends out most of the heat a black wire would. */
const EMISSIVITY = 0.8

/** The heater's wire is just long enough to use its watts. Hot wire resists a little more, so the two are worked out together. */
export const HEATER = (() => {
  const resistance = VOLTS ** 2 / WATTS
  let temperature = ROOM
  let length = 0
  for (let round = 0; round < 20; round++) {
    length = resistance * AREA / resistivityOf('nichrome', temperature)
    const surface = 2 * Math.sqrt(Math.PI * AREA) * length
    temperature = temperatureOfHeater(WATTS, surface, EMISSIVITY)
  }
  return { watts: WATTS, volts: VOLTS, area: AREA, resistance, length, temperature, current: WATTS / VOLTS }
})()

/** Two metres of cable: the current goes there and back. */
export const CABLE = (() => {
  const area = 0.75e-6
  const resistance = resistanceOf({ metal: 'copper', length: 4, area })
  return { area, resistance, watts: HEATER.current ** 2 * resistance }
})()
