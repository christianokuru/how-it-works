/** Materials and colours that every 3D picture shares. The blue, gold, ink and background are the site's own. */
import { AdditiveBlending, CanvasTexture, MeshBasicMaterial, MeshStandardMaterial, Sprite, SpriteMaterial } from 'three'
import type { ColorRepresentation, MeshBasicMaterialParameters, MeshStandardMaterialParameters } from 'three'

export const siteColours = {
  background: 0x040608,
  electric: 0x8fdcff,
  gold: 0xffc93c,
  goldGlow: 0xd89a1c,
  ink: 0xeef4f8,
  outline: 0x40515d,
  table: 0x10191f,
} as const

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

/** A letter or a sign with a dark edge, to put on something in the picture. */
export function createSignPicture(text: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  pen.font = '600 40px "Instrument Sans", sans-serif'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineWidth = 9
  pen.strokeStyle = '#040608'
  pen.strokeText(text, 32, 34)
  pen.fillStyle = '#eef4f8'
  pen.fillText(text, 32, 34)
  return new CanvasTexture(canvas)
}

/** Goes smoothly from 0 to 1 while x goes from a to b. */
export const smooth = (x: number, a: number, b: number) => {
  const share = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return share * share * (3 - 2 * share)
}
