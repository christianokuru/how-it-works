import { InstancedMesh, Mesh, Object3D } from 'three'
import type { BufferGeometry, Material } from 'three'
import type { Point } from './types'

/** Short ways to put shapes into a group. */
export function createBuilder(group: Object3D) {
  const dummy = new Object3D()

  return {
    add<Look extends Material>(geometry: BufferGeometry, look: Look, [x, y, z]: Point = [0, 0, 0], to: Object3D = group) {
      const mesh = new Mesh(geometry, look)
      mesh.position.set(x, y, z)
      to.add(mesh)
      return mesh
    },

    /** Many copies of one shape, drawn in one go. */
    many(geometry: BufferGeometry, look: Material, count: number, to: Object3D = group) {
      const mesh = new InstancedMesh(geometry, look, count)
      mesh.frustumCulled = false
      to.add(mesh)
      return mesh
    },

    /** Places one of many copies. A size of 0 hides it. */
    put(mesh: InstancedMesh, index: number, [x, y, z]: Point, size: number) {
      dummy.position.set(x, y, z)
      dummy.scale.setScalar(Math.max(0.0001, size))
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
    },
  }
}
