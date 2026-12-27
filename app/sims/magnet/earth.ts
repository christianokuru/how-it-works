/** The Earth's magnetic field, as if there were one small magnet in its middle. The same rules as field.ts. */
import type { Vector } from './field'

/** At the Earth's surface, half way between its magnetic poles, in teslas. Measured, for 2025. */
const MIDDLE = 29.7e-6
/** Where the magnetic pole near the North Pole is, in degrees. */
const POLE = { latitude: 80.8, longitude: -72.7 }
export const LAGOS = { latitude: 6.5, longitude: 3.4 } as const

const radians = (degrees: number) => degrees * Math.PI / 180

/** A direction from the middle of the Earth. y goes to the North Pole, and x to Lagos's side of the equator. */
export function directionOf(latitude: number, longitude: number = LAGOS.longitude): Vector {
  const [up, round] = [radians(latitude), radians(longitude - LAGOS.longitude)]
  return [Math.cos(up) * Math.cos(round), Math.sin(up), -Math.cos(up) * Math.sin(round)]
}
/** The Earth's magnet leans about 9 degrees away from the line through the North and South Poles. */
export const MAGNET_NORTH = directionOf(POLE.latitude, POLE.longitude)

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** The field at the surface, in teslas. */
export function earthFieldAt(place: Vector): Vector {
  const along = 3 * dot(MAGNET_NORTH, place)
  return [0, 1, 2].map(k => MIDDLE * (MAGNET_NORTH[k]! - along * place[k]!)) as unknown as Vector
}

/** How strong the field is, and how far a compass needle dips into the ground, in degrees. */
export function compassAt(latitude: number) {
  const place = directionOf(latitude)
  const field = earthFieldAt(place)
  const strength = Math.hypot(...field)
  return { strength, dip: -Math.asin(dot(field, place) / strength) * 180 / Math.PI }
}
