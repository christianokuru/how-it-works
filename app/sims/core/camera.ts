import type { PerspectiveCamera } from 'three'
import { MathUtils, Vector3 } from 'three'
import type { Point } from './types'

/** Where the camera wants to be. Turn and tilt are in radians. */
export interface Shot {
  target: Point
  distance: number
  turn: number
  tilt: number
  /** How far it drifts from side to side, to show depth. */
  sway: number
}

/** Moves smoothly between shots, and lets the visitor look around from each one. */
export function createCameraRig(camera: PerspectiveCamera, calm: boolean, startDistance = 46) {
  const target = new Vector3()
  const goal = new Vector3()
  let distance = startDistance
  let turn = 0.25
  let tilt = 0.3
  let dragTurn = 0
  let dragTilt = 0
  let zoom = 1

  return {
    get zoom() { return zoom },
    /** How far the camera is from what it looks at. */
    get distance() { return distance },

    drag(right: number, down: number) {
      dragTurn -= right * 0.008
      dragTilt = MathUtils.clamp(dragTilt + down * 0.006, -0.9, 1.1)
    },

    zoomBy(factor: number) {
      zoom = MathUtils.clamp(zoom * factor, 0.4, 2)
    },

    reset() {
      dragTurn = dragTilt = 0
      zoom = 1
    },

    update(shot: Shot, seconds: number, now: number) {
      const ease = calm ? 1 : Math.min(1, seconds * 2.6)
      const turnEase = Math.min(1, ease * 1.6)
      const sway = calm ? 0 : Math.sin(now * 0.00025) * shot.sway
      target.lerp(goal.set(...shot.target), ease)
      distance *= Math.pow(shot.distance * zoom / distance, ease)
      turn += (shot.turn + dragTurn + sway - turn) * turnEase
      tilt += (MathUtils.clamp(shot.tilt + dragTilt, -0.6, 1.45) - tilt) * turnEase
      camera.position.set(
        target.x + Math.sin(turn) * Math.cos(tilt) * distance,
        target.y + Math.sin(tilt) * distance,
        target.z + Math.cos(turn) * Math.cos(tilt) * distance,
      )
      camera.lookAt(target)
      camera.updateMatrixWorld()
    },
  }
}
