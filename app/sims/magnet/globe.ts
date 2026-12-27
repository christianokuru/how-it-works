import { CylinderGeometry, Group, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three'
import type { Scene } from 'three'
import { createBuilder } from '../core/builder'
import { flat, solid } from '../core/looks'
import { directionOf, earthFieldAt, LAGOS, MAGNET_NORTH } from './earth'
import type { Vector } from './field'
import { colours, createBar, createNeedleShape, needleLook } from './looks'
import type { Letters } from './looks'

export const RADIUS = 20
/** Compasses stand this far above the ground. */
const LIFT = 4.4
const RING = 24
const RIGHT = new Vector3(1, 0, 0)

/** The Earth with compasses round it, and the magnet that would make the same field. */
export function createGlobe(scene: Scene, letters: Letters) {
  const group = new Group()
  scene.add(group)
  const { add, many, put } = createBuilder(group)

  const { bar, shape } = createBar(letters, 5)
  // Its north end is on the south side of the Earth.
  shape(22, 1)
  bar.quaternion.setFromUnitVectors(RIGHT, new Vector3(...MAGNET_NORTH).negate())
  group.add(bar)

  const sea = add(new SphereGeometry(RADIUS, 48, 32), solid(colours.sea, { transparent: true, opacity: 0.42, depthWrite: false }))
  sea.renderOrder = 2
  const gridLook = solid(colours.grid, { transparent: true, opacity: 0.5 })
  for (const latitude of [-60, -30, 0, 30, 60]) {
    const up = latitude * Math.PI / 180
    add(new TorusGeometry(RADIUS * Math.cos(up), latitude ? 0.07 : 0.16, 6, 72).rotateX(Math.PI / 2), gridLook, [0, RADIUS * Math.sin(up), 0])
  }
  for (let turn = 0; turn < 6; turn++) add(new TorusGeometry(RADIUS, 0.07, 6, 72).rotateY(turn * Math.PI / 6), gridLook)
  // The line through both poles, which the Earth turns round.
  add(new CylinderGeometry(0.14, 0.14, RADIUS * 2 + 5, 8), flat(colours.ink, { transparent: true, opacity: 0.6 }))
  const lagos = many(new SphereGeometry(0.75, 18, 12), flat(colours.gold), 1)
  const [x, y, z] = directionOf(LAGOS.latitude)
  put(lagos, 0, [x * RADIUS, y * RADIUS, z * RADIUS], 1)

  const matrix = new Matrix4()
  const needleAt = (place: Vector, size: number) => matrix.compose(
    new Vector3(...place).multiplyScalar(RADIUS + LIFT),
    new Quaternion().setFromUnitVectors(RIGHT, new Vector3(...earthFieldAt(place)).normalize()),
    new Vector3(size, size, size),
  )
  const ring = many(createNeedleShape(0.13), needleLook(), RING)
  for (let i = 0; i < RING; i++) ring.setMatrixAt(i, needleAt(directionOf(i * 360 / RING), 4.2))

  const walker = many(createNeedleShape(0.14), needleLook(), 1)
  const dish = add(new TorusGeometry(4.4, 0.3, 10, 44), flat(colours.gold))

  return {
    group,
    show(latitude: number) {
      const place = directionOf(latitude)
      walker.setMatrixAt(0, needleAt(place, 7.6))
      walker.instanceMatrix.needsUpdate = true
      dish.position.set(...place).multiplyScalar(RADIUS + LIFT)
    },
  }
}
