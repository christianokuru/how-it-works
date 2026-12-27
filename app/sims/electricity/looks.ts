/** Colours of the 3D torch. */
import type { Color } from 'three'
import { siteColours } from '../core/looks'
import type { Plate } from './cell'
import { glowColour } from './engine'
import type { Metal } from './metals'

export const colours = {
  background: siteColours.background,
  electron: siteColours.electric,
  electronGlow: 0x3f86a8,
  followed: siteColours.gold,
  followedGlow: siteColours.goldGlow,
  copper: 0xc07a50,
  metal: 0xb9c6cf,
  cell: 0x33434e,
  cellBand: 0x8fa6b4,
  ink: siteColours.ink,
  outline: siteColours.outline,
  plastic: 0xe8ece2,
  table: siteColours.table,
  glass: 0xbfd8e6,
  coldBulb: 0x4a5a66,
  ruler: 0xc9b58a,
  zinc: 0xa9b7c4,
  sulfate: 0x9fd08a,
  copperWater: 0x2f86d6,
  clay: 0xa8765a,
  paste: 0xe6dcc3,
  blackMix: 0x23272b,
  carbon: 0x565d63,
} as const

/** Each metal as a wire, and as atoms. A mix has a second kind of atom. */
export const metalColours: Record<Metal, { wire: number, atom: number, second?: number }> = {
  copper: { wire: colours.copper, atom: 0x804f38 },
  aluminium: { wire: 0xd5dde2, atom: 0x9aa4ab },
  iron: { wire: 0x6f767b, atom: 0x585c61 },
  nichrome: { wire: 0x9b988f, atom: 0x63666a, second: 0xdfe6ea },
  tungsten: { wire: 0x6b7075, atom: 0x5c6169 },
}

/** The metals we put in a glass cell. */
export const plateColours: Record<Plate, number> = { zinc: colours.zinc, iron: 0x6f767b, copper: colours.copper, silver: 0xeef2f5 }

/** Screens store light in this uneven way, so real amounts of light must be turned into it before they are shown. */
export const forScreen = (light: number) => Math.min(1, light) ** (1 / 2.2)

/** The colour of something this hot, for the screen. */
export const hotColour = (temperature: number, into: Color) => into.setRGB(...(glowColour(temperature).map(forScreen) as [number, number, number]))
