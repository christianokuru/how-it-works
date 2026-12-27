/** Numbers the lesson's text quotes. They all come from the engine. */
import { cellResistance, copperGrown, HOURS_OF_LIGHT, JAR, pushBetween, zincLeft } from '../electricity/cell'
import { electronsIn } from '../electricity/engine'
import { roughly } from '../electricity/units'

const push = pushBetween('zinc', 'copper')

export const facts = {
  push: push.toFixed(2),
  zincUsed: (JAR.zincGrams - zincLeft(1)).toFixed(0),
  copperGrown: copperGrown(1).toFixed(0),
  hours: roughly(HOURS_OF_LIGHT, 10),
  inside: cellResistance().toFixed(2),
  electronsInCoulomb: (electronsIn(1) / 1e18).toFixed(1),
} as const
