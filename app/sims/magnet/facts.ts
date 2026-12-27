/** Numbers the lesson's text quotes. They all come from the engine. */
import { fieldAt } from './field'
import { compassAt, LAGOS } from './earth'
import { pullOn } from './nail'
import { IRON_LIMIT } from './needles'
import { movesAt } from './table'

const iron = (gap: number) => pullOn('iron', gap / 1000)
const middle = [{ from: -0.025, to: 0.025, way: 1 }] as const
/** Beside the middle of our magnet, in centimetres. */
const besideStrength = (centimetres: number) => Math.hypot(...fieldAt(middle, [0, 0, centimetres / 100]))
const earthInLagos = compassAt(LAGOS.latitude).strength

/** 2,430,000 becomes "2 million". */
const millions = (number: number) => `${Math.round(number / 1e6)} million`

export const facts = {
  jumpsAt: (movesAt({ kind: 'nail', metal: 'iron' }) / 10).toFixed(1),
  ironAtOne: iron(10).toFixed(2),
  weakerAluminium: millions(iron(10) / pullOn('aluminium', 0.01)),
  growth: Math.round(iron(10) / iron(20)),
  ironLimit: `${IRON_LIMIT} °C`,
  lagos: Math.round(earthInLagos * 1e6),
  asStrongAsEarth: Array.from({ length: 60 }, (_, i) => i + 5).find(distance => besideStrength(distance) < earthInLagos)!,
} as const
