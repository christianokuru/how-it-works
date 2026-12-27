import { MathUtils, Vector3 } from 'three'
import { FIELD_OF_VIEW } from './stage'
import type { Stage } from './stage'
import type { Point } from './types'

/** Finds the nearest of some places to a tap, or null if nothing is close enough. */
export type FindNearest = (places: readonly Point[]) => number | null

/** How close to something a tap has to be, in pixels. */
const TAP_REACH = 30

/** Goes between the 3D scene and the flat screen. */
export function createView({ camera, size }: Pick<Stage, 'camera' | 'size'>) {
  const projected = new Vector3()

  /** Where a point of the scene is on the screen, in pixels. */
  const project = (point: Point) => {
    projected.set(...point).project(camera)
    return { x: (projected.x + 1) / 2 * size.width, y: (1 - projected.y) / 2 * size.height }
  }

  return {
    project,

    /** The distance at which something this tall and wide just fits. */
    fit(height: number, width: number) {
      const reach = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2))
      return Math.max(height / 2 / reach, width / 2 / reach / camera.aspect)
    },

    nearestTo: (x: number, y: number): FindNearest => (places) => {
      let nearest: number | null = null
      let reach = TAP_REACH
      places.forEach((place, index) => {
        const at = project(place)
        const distance = Math.hypot(at.x - x, at.y - y)
        if (distance >= reach) return
        reach = distance
        nearest = index
      })
      return nearest
    },
  }
}
