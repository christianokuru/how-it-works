/** What a lesson tells the 3D scene to draw. Every electricity lesson fills in the parts it uses. */
import { WIRE_RADIUS } from './crowd'
import type { Crowd } from './crowd'
import type { Cell } from './engine'
import type { Metal } from './metals'

/** The torch, its battery, a piece of wire from inside, one electron up close, or a thinner wire from inside. */
export type View = 'torch' | 'battery' | 'wire' | 'ride' | 'bulb'
/** Something that breaks the loop. */
export type Gap = 'cut' | 'plastic'
export type End = 'minus' | 'plus'

/** The front wire, swapped for one we want to test. */
export interface TestWire {
  metal: Metal
  /** Square metres. */
  area: number
  /** Metres between the two clips. Null when the wire fills the whole front, without a ruler. */
  between: number | null
}

export interface Picture {
  view: View
  /** The switch is closed. */
  closed: boolean
  cells: readonly Cell[]
  /** A box pushes, and not the cells. */
  supply: boolean
  gap: Gap | null
  /** See through the torch's wire, to the electrons in it. */
  seeThrough: boolean
  /** An ammeter before the bulb, and one after it. */
  meters: boolean
  /** An ammeter takes the place of the bulb. */
  meterForBulb: boolean
  arrows: 'electrons' | 'exam' | null
  testedEnd: End | null
  test: TestWire | null

  // Inside the wire
  crowd: Crowd
  /** The radius the camera makes room for. It stays the same while wires are compared, so a thicker one looks thicker. */
  widest: number
  electrons: 'hidden' | 'still' | 'moving'
  /** The number of the electron the visitor follows. */
  followed: number
  metal: Metal
  /** Kelvin. Null means as hot as the bulb's wire is right now. */
  heat: number | null
  /** Where the counting ring is, from the middle of the picture. */
  countingPlace: number | null
}

/** A picture with everything off, for the parts a lesson doesn't use. */
export const plainPicture = {
  gap: null, meters: false, meterForBulb: false, arrows: null, testedEnd: null, test: null, countingPlace: null, metal: 'copper', widest: WIRE_RADIUS,
} as const satisfies Partial<Picture>

/** Changes with every frame. The scene reads it while drawing, so it isn't reactive. */
export interface Live {
  /** The bulb's wire, in kelvin. */
  temperature: number
  /** How far the torch's electrons have moved along the loop. */
  travelled: number
  /** Seconds since the switch was closed, for a slowed down replay. Infinity when there is none. */
  pushTime: number
  /** Seconds since an end of the battery was tapped. */
  sinceTest: number
}
