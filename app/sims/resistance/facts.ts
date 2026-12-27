/** Numbers the lesson's text quotes. They all come from the engine. */
import { electronLife, resistanceOf, resistivityOf, WIRE } from '../electricity/engine'
import { roughly } from '../electricity/units'
import { CABLE, HEATER } from './heater'
import { NICHROME_METRE } from './lab'

export const facts = {
  atomsBetweenBumps: roughly(electronLife.atomsBetweenBumps, 10),
  /** How many times more nichrome resists than copper. */
  worse: Math.round(resistivityOf('nichrome') / resistivityOf('copper')),
  thickCopper: resistanceOf({ metal: 'copper', ...WIRE }).toFixed(2),
  nichromeMetre: NICHROME_METRE.toFixed(0),
  heaterCurrent: HEATER.current.toFixed(1),
  heaterResistance: HEATER.resistance.toFixed(0),
  heaterWatts: HEATER.watts.toLocaleString('en-GB'),
  cableWatts: CABLE.watts.toFixed(0),
} as const
