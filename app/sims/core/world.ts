import { DirectionalLight, Fog, HemisphereLight } from 'three'
import type { PerspectiveCamera, Scene } from 'three'
import { createCameraRig } from './camera'
import type { Shot } from './camera'
import { listenToGestures } from './gestures'
import { createLabels } from './labels'
import type { Label } from './labels'
import { siteColours, smooth } from './looks'
import { createStage } from './stage'
import { createView } from './view'
import type { FindNearest } from './view'

export interface WorldOptions {
  /** The visitor asked for less movement. */
  calm: boolean
  startDistance: number
  /** Where the camera should be now, or null while there is nothing to show. */
  shot: () => Shot | null
  /** Draws one frame. The camera has already moved. */
  draw: (seconds: number, now: number, distance: number) => void
  onTap: (findNearest: FindNearest) => void
  /** How far the visitor has zoomed: below 1 is closer, above 1 is further away. */
  onZoom: (zoom: number) => void
}

export interface World {
  scene: Scene
  camera: PerspectiveCamera
  fit: (height: number, width: number) => number
  /** Forgets how the visitor had turned the picture. */
  straighten: () => void
  setLabels: (labels: readonly Label[]) => void
  dispose: () => void
}

/** Labels wait until the camera has nearly arrived. */
const ARRIVED = 1.4

/** Light, camera, labels and touch for a 3D lesson that goes from things on a table down to atoms. */
export function createWorld(host: HTMLElement, { calm, startDistance, shot, draw, onTap, onZoom }: WorldOptions): World {
  const stage = createStage(host, update)
  const { scene, camera } = stage
  const fog = new Fog(siteColours.background, 10, 30)
  scene.fog = fog
  const sun = new DirectionalLight(0xffffff, 2.6)
  sun.position.set(-3, 6, 5)
  scene.add(sun, new HemisphereLight(0xcfe0ec, 0x4a382e, 1.7))
  const labels = createLabels(host)
  const { fit, project, nearestTo } = createView(stage)
  const rig = createCameraRig(camera, calm, startDistance)
  let waiting: readonly Label[] = []
  let labelsShown = false

  /** A table is much bigger than a piece of metal seen from inside, so how deep the camera looks has to change on the way. */
  function lookDeep(distance: number) {
    const far = smooth(distance, 30, 150)
    camera.near = Math.max(0.08, distance * 0.03)
    camera.far = Math.max(80, distance * 6)
    camera.updateProjectionMatrix()
    fog.near = distance * (0.75 + far * 0.3)
    fog.far = distance * (1.15 + far * 1.6) + 9
  }

  function update(seconds: number, now: number) {
    const goal = shot()
    if (!goal) return
    rig.update(goal, seconds, now)
    lookDeep(rig.distance)
    draw(seconds, now, rig.distance)
    const away = rig.distance / goal.distance / rig.zoom
    const arrived = away < ARRIVED && away > 1 / ARRIVED
    if (arrived !== labelsShown) {
      labelsShown = arrived
      labels.set(arrived ? waiting : [])
    }
    labels.place(project, stage.size.width, stage.size.height)
  }

  const stopListening = listenToGestures(host, {
    onDrag: rig.drag,
    onZoom(factor) {
      rig.zoomBy(factor)
      onZoom(rig.zoom)
    },
    onTap: (x, y) => onTap(nearestTo(x, y)),
  })
  // The first frame waits until the lesson has finished setting up its scene.
  queueMicrotask(stage.start)

  return {
    scene,
    camera,
    fit,
    straighten: () => rig.reset(),
    setLabels(next) {
      waiting = next
      if (labelsShown) labels.set(next)
    },
    dispose() {
      stopListening()
      labels.dispose()
      stage.dispose()
    },
  }
}
