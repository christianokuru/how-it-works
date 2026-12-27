import { BoxGeometry, Group, Matrix4, Quaternion, SphereGeometry, Vector3 } from 'three'
import type { Scene } from 'three'
import { createBuilder } from '../core/builder'
import { solid } from '../core/looks'
import type { Point } from '../core/types'
import { colours, createNeedleShape, needleLook } from './looks'
import type { Needles } from './needles'

export interface GridOptions {
  /** Where the middle of the grid is in the scene. */
  at: Point
  /** The most needles it will have to draw. */
  most: number
  /** Draws an atom round every needle. */
  atoms?: boolean
}

const RIGHT = new Vector3(1, 0, 0)

/** A block of tiny magnets, seen from inside the metal. */
export function createGrid(scene: Scene, { at, most, atoms = false }: GridOptions) {
  const group = new Group()
  group.position.set(...at)
  scene.add(group)
  const { add, many, put } = createBuilder(group)
  const needles = many(createNeedleShape(atoms ? 0.17 : 0.23), needleLook(true), most)
  const balls = many(new SphereGeometry(atoms ? 0.2 : 0.3, 18, 14), solid(atoms ? colours.atom : colours.carbon), most)
  const slab = add(new BoxGeometry(1, 1, 1), solid(colours.slice, { transparent: true, opacity: 0.16, depthWrite: false }))
  slab.visible = !atoms
  const length = atoms ? 0.9 : 0.94
  const size = new Vector3(length, length, length)
  const matrix = new Matrix4()
  const turn = new Quaternion()
  const place = new Vector3()
  const way = new Vector3()
  let last: Needles | null = null

  const placeOf = (model: Needles, index: number) => {
    const [x, y, z] = model.placeOf(index)
    return place.set(x - (model.size[0] - 1) / 2, y - (model.size[1] - 1) / 2, z - (model.size[2] - 1) / 2)
  }

  function start(model: Needles) {
    last = model
    slab.scale.set(model.size[0] + 0.2, model.size[1] + 0.2, model.size[2] + 0.2)
    let count = 0
    for (let i = 0; i < model.count; i++) if (atoms || !model.present[i]) put(balls, count++, placeOf(model, i).toArray(), 1)
    balls.count = count
    balls.instanceMatrix.needsUpdate = true
  }

  return {
    group,
    draw(model: Needles) {
      if (model !== last) start(model)
      let count = 0
      for (let i = 0; i < model.count; i++) {
        if (!model.present[i]) continue
        way.set(model.at[i * 3]!, model.at[i * 3 + 1]!, model.at[i * 3 + 2]!)
        needles.setMatrixAt(count++, matrix.compose(placeOf(model, i), turn.setFromUnitVectors(RIGHT, way), size))
      }
      needles.count = count
      needles.instanceMatrix.needsUpdate = true
    },
    /** Where the needles are in the scene, for taps. */
    places: (model: Needles): Point[] => Array.from({ length: model.count }, (_, i) => placeOf(model, i).add(group.position).toArray()),
  }
}
