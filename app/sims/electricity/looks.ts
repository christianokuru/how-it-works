/** Colours and materials of the 3D torch. The blue, gold and background are the site's own. */
import { AdditiveBlending, CanvasTexture, MeshBasicMaterial, MeshStandardMaterial, Sprite, SpriteMaterial } from 'three'
import type { ColorRepresentation, MeshBasicMaterialParameters, MeshStandardMaterialParameters, Color } from 'three'
import type { Plate } from './cell'
import { glowColour } from './engine'
import type { Metal } from './metals'

export const colours = {
  background: 0x040608,
  electron: 0x8fdcff,
  electronGlow: 0x3f86a8,
  followed: 0xffc93c,
  followedGlow: 0xd89a1c,
  copper: 0xc07a50,
  metal: 0xb9c6cf,
  cell: 0x33434e,
  cellBand: 0x8fa6b4,
  ink: 0xeef4f8,
  outline: 0x40515d,
  plastic: 0xe8ece2,
  table: 0x10191f,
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

export const solid = (color: ColorRepresentation, more: MeshStandardMaterialParameters = {}) =>
  new MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1, ...more })

export const flat = (color: ColorRepresentation, more: MeshBasicMaterialParameters = {}) => new MeshBasicMaterial({ color, ...more })

/** A soft round spot of light. */
export function createGlowPicture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  const spot = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  spot.addColorStop(0, 'rgba(255,255,255,1)')
  spot.addColorStop(0.25, 'rgba(255,255,255,.45)')
  spot.addColorStop(1, 'rgba(255,255,255,0)')
  pen.fillStyle = spot
  pen.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

export const glowSprite = (map: CanvasTexture, color: ColorRepresentation, size: number, onTop = false) => {
  const sprite = new Sprite(new SpriteMaterial({ map, color, transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: !onTop }))
  sprite.scale.setScalar(size)
  return sprite
}

/** Screens store light in this uneven way, so real amounts of light must be turned into it before they are shown. */
export const forScreen = (light: number) => Math.min(1, light) ** (1 / 2.2)

/** The colour of something this hot, for the screen. */
export const hotColour = (temperature: number, into: Color) => into.setRGB(...(glowColour(temperature).map(forScreen) as [number, number, number]))

/** Goes smoothly from 0 to 1 while x goes from a to b. */
export const smooth = (x: number, a: number, b: number) => {
  const share = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return share * share * (3 - 2 * share)
}
