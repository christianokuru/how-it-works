/** Colours and shapes of the magnets. North is red and south is blue, on every magnet from the bar down to an atom. */
import { BoxGeometry, BufferAttribute, ConeGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import type { BufferGeometry, Texture } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createSignPicture, flat, siteColours, solid } from '../core/looks'
import type { NailMetal } from './nail'

export const colours = {
  ...siteColours,
  north: 0xff6a4d,
  south: 0x4fa9e6,
  dish: 0x1a262e,
  slice: 0x6f7f8b,
  atom: 0x71818d,
  carbon: 0x93a1ab,
  sea: 0x173a52,
  grid: 0x4b7590,
} as const

export const nailColours: Record<NailMetal, number> = { iron: 0x8b969e, copper: 0xc07a50, aluminium: 0xdfe5e9 }

function paint(geometry: BufferGeometry, colour: number) {
  const count = geometry.attributes.position!.count
  const parts = [(colour >> 16 & 255) / 255, (colour >> 8 & 255) / 255, (colour & 255) / 255]
  geometry.setAttribute('color', new BufferAttribute(Float32Array.from({ length: count * 3 }, (_, i) => parts[i % 3]!), 3))
  return geometry
}

/** A compass needle along x, one long. Its red end points to the right. */
export const createNeedleShape = (thickness: number) => mergeGeometries([
  paint(new ConeGeometry(thickness, 0.5, 10).rotateZ(-Math.PI / 2).translate(0.25, 0, 0), colours.north),
  paint(new ConeGeometry(thickness, 0.5, 10).rotateZ(Math.PI / 2).translate(-0.25, 0, 0), colours.south),
])
/** Needles deep inside a metal shine a little, or their colours would be lost. */
export const needleLook = (shining = false) => shining ? flat(0xffffff, { vertexColors: true }) : solid(0xffffff, { vertexColors: true, roughness: 0.5 })

export type Letters = Record<'N' | 'S', Texture>
export const createLetters = (): Letters => ({ N: createSignPicture('N'), S: createSignPicture('S') })

/** A bar magnet along x, painted red and blue, with a letter on each half. Its north end is on the right. */
export function createBar(letters: Letters, side: number) {
  const bar = new Group()
  const half = (colour: number, letter: Texture) => {
    const box = new Mesh(new BoxGeometry(1, side, side), solid(colour))
    const sign = new Mesh(new PlaneGeometry(side * 0.9, side * 0.9).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: letter, transparent: true, depthWrite: false }))
    sign.position.y = side / 2 + 0.05
    bar.add(box, sign)
    return { box, sign }
  }
  const north = half(colours.north, letters.N)
  const south = half(colours.south, letters.S)

  return {
    bar,
    /** How long it is, and which end is north. */
    shape(length: number, way: 1 | -1) {
      for (const [{ box, sign }, side] of [[north, way], [south, -way]] as const) {
        box.scale.x = length / 2
        box.position.x = sign.position.x = side * length / 4
      }
    },
  }
}
