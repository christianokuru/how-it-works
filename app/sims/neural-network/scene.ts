import { MathUtils, Vector3 } from 'three'
import { createCameraRig } from '../core/camera'
import type { Shot } from '../core/camera'
import { listenToGestures } from '../core/gestures'
import { createLabels } from '../core/labels'
import type { Label } from '../core/labels'
import { createStage, FIELD_OF_VIEW } from '../core/stage'
import type { Point } from '../core/types'
import { LAYER_SIZES } from './engine'
import { LEVELS, NEURONS, placeOfNeuron, PLACES } from './layout'
import { createMeshes } from './meshes'
import {
  correctionStrength, followedPixel, isEntered, neuronFocus, neuronGlow, pixelBrightness, runningTotals, wireFocus, writeWires,
} from './strengths'
import type { Picture } from './strengths'

export type View = 'system' | 'pixels' | 'layer' | 'neuron' | 'sum'
export type Tint = 'signals' | 'neutral' | 'weights'

/** Finds the nearest of some places to a tap, or null if nothing is close enough. */
export type FindNearest = (places: readonly Point[]) => number | null

export interface SceneOptions {
  /** The visitor asked for less movement. */
  calm: boolean
  onTap: (findNearest: FindNearest) => void
  /** How far the visitor has zoomed: below 1 is closer, above 1 is further away. */
  onZoom: (zoom: number) => void
  /** The signal reached the answers, or started again. */
  onAnswers: (reached: boolean) => void
  /** How many inputs the open neuron has added so far. */
  onCounted: (count: number) => void
}

export type NetworkScene = ReturnType<typeof createScene>

/** Seconds it takes to add up all the inputs of a neuron. */
const COUNTING_TIME = 11
/** How close to something a tap has to be, in pixels. */
const TAP_REACH = 30
/** Past the top layer: the correction has gone all the way down. */
const RETURNED = 9

/** The 3D network. It only draws: it is told what to show, and reports what the visitor does. */
export function createScene(host: HTMLElement, options: SceneOptions) {
  const uniforms = {
    uTime: { value: 0 },
    uFront: { value: -1 },
    uTrickle: { value: options.calm ? 0 : 1 },
    uCounted: { value: -1 },
    uOpen: { value: 0 },
    uNeutral: { value: 0 },
    uShowWeights: { value: 0 },
    uReturn: { value: RETURNED },
  }
  const stage = createStage(host, update)
  const meshes = createMeshes(stage.scene, uniforms)
  const labels = createLabels(host)
  const rig = createCameraRig(stage.camera, options.calm)

  let picture: Picture | null = null
  let view: View = 'system'
  let signalGoal = -1
  let counted = 0
  let sum = { totals: [0], biggest: 1 }
  let wireGoal: Float32Array = new Float32Array()
  let neuronGoal: Float32Array = new Float32Array()
  let settling = false

  // ---------- camera

  /** The distance at which something this tall and wide just fits. */
  const fit = (height: number, width: number) => {
    const reach = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2))
    return Math.max(height / 2 / reach, width / 2 / reach / stage.camera.aspect)
  }

  function shotOf(): Shot {
    const selected = picture?.selected ?? { layer: 0 as const, neuron: 0 }
    const [x, y, z] = placeOfNeuron(selected)
    const below = LEVELS[selected.layer]
    switch (view) {
      case 'system': return { target: [0, 0.1, 0], distance: fit(17.4, 13.4), turn: 0.22, tilt: 0.2, sway: 0.16 }
      case 'pixels': return { target: [0, LEVELS[0], 0], distance: fit(8.6, 9), turn: 0, tilt: 1.12, sway: 0 }
      case 'layer': return { target: [0, LEVELS[selected.layer + 1]! - 0.5, 0], distance: fit(9.5, selected.layer === 2 ? 13 : 12.4), turn: 0.1, tilt: 0.42, sway: 0.16 }
      case 'neuron': return { target: [x * 0.55, (y + below) / 2 + 0.1, z * 0.4], distance: fit(y - below + 4.2, 8.8), turn: 0.16, tilt: 0.36, sway: 0.16 }
      case 'sum': return { target: [x, y - 0.12, z], distance: fit(1.75, 1.75), turn: 0.2, tilt: 0.12, sway: 0.12 }
    }
  }

  const projected = new Vector3()
  const project = (point: Point) => {
    projected.set(...point).project(stage.camera)
    return { x: (projected.x + 1) / 2 * stage.size.width, y: (1 - projected.y) / 2 * stage.size.height }
  }

  // ---------- every frame

  function moveSignal(seconds: number) {
    if (uniforms.uReturn.value < RETURNED) uniforms.uReturn.value += seconds * 3
    if (uniforms.uFront.value >= signalGoal) return
    const wasThere = uniforms.uFront.value >= 2.9
    const speed = view === 'layer' ? 0.6 : 1.15
    uniforms.uFront.value = Math.min(signalGoal, uniforms.uFront.value + seconds * speed)
    if (!wasThere && uniforms.uFront.value >= 2.9) options.onAnswers(true)
  }

  function countInputs(seconds: number) {
    const inside = view === 'sum' && picture !== null
    uniforms.uOpen.value += ((inside ? 1 : 0) - uniforms.uOpen.value) * Math.min(1, seconds * (inside ? 1.6 : 9))
    meshes.total.visible = meshes.totalGlow.visible = inside && uniforms.uOpen.value > 0.3
    if (!inside) {
      uniforms.uCounted.value = -1
      return
    }
    const inputs = LAYER_SIZES[picture!.selected.layer]
    const before = Math.floor(counted)
    counted = Math.min(inputs, counted + seconds * inputs / COUNTING_TIME)
    uniforms.uCounted.value = counted < inputs ? counted : inputs + 30
    if (Math.floor(counted) !== before) options.onCounted(Math.floor(counted))

    const total = sum.totals[Math.floor(counted)]!
    const size = 0.05 + 0.17 * Math.min(1, Math.abs(total) / sum.biggest)
    const shownSize = MathUtils.lerp(meshes.total.scale.x, size, Math.min(1, seconds * 10))
    meshes.colourTotal(total >= 0)
    meshes.total.position.set(...placeOfNeuron(picture!.selected))
    meshes.total.scale.setScalar(shownSize)
    meshes.totalGlow.position.copy(meshes.total.position)
    meshes.totalGlow.quaternion.copy(stage.camera.quaternion)
    meshes.totalGlow.scale.setScalar(shownSize * 2.4)
  }

  /** Fades each part towards how much it should stand out. */
  function settle(seconds: number) {
    if (!settling) return
    const ease = options.calm ? 1 : Math.min(1, seconds * 5)
    let furthest = 0
    const fade = (values: Float32Array, size: number, offset: number, goals: Float32Array) => {
      goals.forEach((goal, i) => {
        const at = i * size + offset
        const gap = goal - values[at]!
        values[at]! += gap * ease
        furthest = Math.max(furthest, Math.abs(gap))
      })
    }
    fade(meshes.wireLook.array as Float32Array, 3, 2, wireGoal)
    fade(meshes.neuronLook.array as Float32Array, 2, 1, neuronGoal)
    meshes.wireLook.needsUpdate = meshes.neuronLook.needsUpdate = true
    settling = furthest > 0.004
  }

  function update(seconds: number, now: number) {
    if (!options.calm) uniforms.uTime.value += seconds
    moveSignal(seconds)
    countInputs(seconds)
    settle(seconds)
    rig.update(shotOf(), seconds, now)
    labels.place(project, stage.size.width, stage.size.height)
  }

  // ---------- touch

  const findNearestTo = (x: number, y: number): FindNearest => (places) => {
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
  }

  const stopListening = listenToGestures(host, {
    onDrag: rig.drag,
    onZoom(factor) {
      rig.zoomBy(factor)
      options.onZoom(rig.zoom)
    },
    onTap: (x, y) => options.onTap(findNearestTo(x, y)),
  })

  stage.start()

  return {
    /** Shows these numbers. Call it whenever anything in the picture changes. */
    show(next: Picture) {
      picture = next
      sum = runningTotals(next)
      writeWires(next, meshes.wireLook.array as Float32Array)
      const glow = neuronGlow(next)
      const pixels = next.run.outputs[0]!
      const brightness = pixelBrightness(next)
      const followed = followedPixel(next)
      NEURONS.forEach((neuron, i) => {
        meshes.neuronLook.setX(i, glow[i]!)
        meshes.neuronKind.setZ(i, isEntered(next, neuron) ? 1 : 0)
      })
      PLACES[0]!.forEach((_, i) => meshes.pixelLook.setXYZ(i, pixels[i]!, brightness, i === followed ? 1 : 0))
      meshes.neuronKind.needsUpdate = meshes.pixelLook.needsUpdate = true
      meshes.wireLook.needsUpdate = meshes.neuronLook.needsUpdate = true
      wireGoal = wireFocus(next)
      neuronGoal = neuronFocus(next)
      settling = true
    },

    /** Moves the camera, and forgets how the visitor had turned it. */
    lookAt(next: View) {
      view = next
      rig.reset()
    },

    /** Sends a signal up, from one step to another. 0 is the picture and 3 is the answers. */
    send(from: number, to: number) {
      uniforms.uFront.value = options.calm ? to : from
      signalGoal = to
      options.onAnswers(uniforms.uFront.value >= 2.9)
    },

    tint(next: Tint) {
      uniforms.uNeutral.value = next === 'neutral' ? 1 : 0
      uniforms.uShowWeights.value = next === 'weights' ? 1 : 0
    },

    /** Starts adding up the open neuron's inputs, or shows them all added already. */
    count(from: 'start' | 'end') {
      counted = from === 'start' && !options.calm ? 0 : LAYER_SIZES[picture?.selected.layer ?? 0]
      options.onCounted(counted)
    },

    /** Runs a gold correction down from the answers. */
    correct(directions: Float32Array) {
      (meshes.wireCorrection.array as Float32Array).set(correctionStrength(directions))
      meshes.wireCorrection.needsUpdate = true
      uniforms.uReturn.value = options.calm ? RETURNED : 0
    },

    stopCorrecting() {
      uniforms.uReturn.value = RETURNED
    },

    setLabels: (next: readonly Label[]) => labels.set(next),

    dispose() {
      stopListening()
      labels.dispose()
      meshes.dispose()
      stage.dispose()
    },
  }
}
