import { DirectionalLight, Fog, HemisphereLight } from 'three'
import { createCameraRig } from '../core/camera'
import type { Shot } from '../core/camera'
import { listenToGestures } from '../core/gestures'
import { createLabels } from '../core/labels'
import type { Label } from '../core/labels'
import { createStage } from '../core/stage'
import { createView } from '../core/view'
import type { FindNearest } from '../core/view'
import { WIRE_RADIUS } from './crowd'
import type { Crowd } from './crowd'
import { createInside, TAP_REACH } from './inside'
import { BATTERY_AT, ENDS, jarsAt, LIQUID_AT, SWITCH_AT, WAYS_IN } from './layout'
import { colours, createGlowPicture, smooth } from './looks'
import type { End, Live, Picture, View } from './picture'
import { createLiquid } from './liquid'
import { createTorch } from './torch'

/** What the visitor touched in the picture. */
export type Tapped = { what: 'switch' | 'wire' | 'jar' } | { what: 'electron', electron: number } | { what: 'end', end: End }

export interface SceneOptions {
  /** The visitor asked for less movement. */
  calm: boolean
  live: Live
  /** The biggest crowd it will have to draw. */
  biggest: Crowd
  onTap: (tapped: Tapped) => void
  /** How far the visitor has zoomed: below 1 is closer, above 1 is further away. */
  onZoom: (zoom: number) => void
}

export type TorchScene = ReturnType<typeof createScene>

const START_DISTANCE = 260
/** Labels wait until the camera has arrived. */
const isThere = (view: View, distance: number) => view === 'torch' ? distance > 110 : view === 'battery' ? distance > 60 : view === 'jar' || view === 'cut' ? distance > 28 && distance < 130 : distance < 38

/** The 3D torch, from the table down to one electron. It only draws: it is told what to show, and reports what the visitor touches. */
export function createScene(host: HTMLElement, { calm, live, biggest, onTap, onZoom }: SceneOptions) {
  const stage = createStage(host, update)
  const { scene, camera } = stage
  const fog = new Fog(colours.background, 10, 30)
  scene.fog = fog
  const sun = new DirectionalLight(0xffffff, 2.6)
  sun.position.set(-3, 6, 5)
  scene.add(sun, new HemisphereLight(0xcfe0ec, 0x4a382e, 1.7))

  const glowPicture = createGlowPicture()
  const torch = createTorch(scene, glowPicture)
  let picture: Picture | null = null
  const inside = createInside(scene, glowPicture, biggest)
  const liquid = createLiquid(scene, glowPicture)
  const labels = createLabels(host)
  const { fit, project, nearestTo } = createView(stage)
  const rig = createCameraRig(camera, calm, START_DISTANCE)
  let waiting: readonly Label[] = []
  let labelsShown = false

  /** One plate from its open side, or both from the front. */
  function liquidShot({ liquid }: Picture): Shot {
    const [x, y, z] = LIQUID_AT
    if (liquid?.only) {
      const way = liquid.only === 'minus' ? -1 : 1
      return { target: [x + way * 4.2, y + 0.2, z], distance: fit(8.6, 8.8), turn: -way * 0.35, tilt: 0.16, sway: 0.08 }
    }
    return { target: [x, y + (liquid?.wired ? 1.7 : 0.6), z], distance: fit(liquid?.wired ? 12.8 : 9.4, 17.4), turn: 0.1, tilt: 0.16, sway: 0.08 }
  }

  function shotOf({ view, meters, widest, jars }: Picture): Shot {
    switch (view) {
      // From the other side, the bulb doesn't hide the meter behind it.
      case 'torch': return { target: [0, 2, -34], distance: fit(128, 196), turn: meters ? -0.8 : 0.16, tilt: 0.66, sway: 0.08 }
      case 'battery': return { target: [BATTERY_AT[0], 2, BATTERY_AT[2]], distance: fit(62, 172), turn: 0.12, tilt: 0.42, sway: 0.08 }
      case 'wire': return { target: [0, -0.35, 0], distance: fit(8.2, 9.4) * widest / WIRE_RADIUS, turn: 0.32, tilt: 0.24, sway: 0.1 }
      case 'bulb': return { target: [0, -0.35, 0], distance: fit(6, 7.6), turn: 0.32, tilt: 0.24, sway: 0.1 }
      case 'jar': return { target: [BATTERY_AT[0], 6, BATTERY_AT[2]], distance: fit(46, 30 + 28 * (jars?.count ?? 1)), turn: 0.3, tilt: 0.3, sway: 0.08 }
      case 'cut': return { target: BATTERY_AT, distance: fit(38, 58), turn: 0.14, tilt: 0.42, sway: 0.08 }
      case 'liquid': return liquidShot(picture!)
      case 'ride': return { target: inside.followedAt(), distance: 6.6, turn: -0.6, tilt: 0.2, sway: 0.1 }
    }
  }

  /** The torch is 40 times bigger than the piece of wire, so how deep the camera looks has to change on the way. */
  function lookDeep(distance: number) {
    const far = smooth(distance, 30, 150)
    camera.near = Math.max(0.08, distance * 0.03)
    camera.far = Math.max(80, distance * 6)
    camera.updateProjectionMatrix()
    fog.near = distance * (0.75 + far * 0.3)
    fog.far = distance * (1.15 + far * 1.6) + 9
  }

  function update(seconds: number, now: number) {
    if (!picture) return
    const shot = shotOf(picture)
    rig.update(shot, seconds, now)
    const distance = rig.distance
    lookDeep(distance)
    torch.draw(picture, live, seconds, distance, calm)
    const isClose = distance < 90
    const isWire = picture.view === 'wire' || picture.view === 'ride' || picture.view === 'bulb' || (picture.view === 'torch' && !picture.jars)
    inside.visible = isClose && isWire
    if (inside.visible) inside.draw(picture, live, camera, seconds, now)

    liquid.group.visible = picture.view === 'liquid' && distance < 45
    if (liquid.group.visible) liquid.draw(picture, camera, seconds, calm)
    // The table would shine through the liquid.
    torch.group.visible &&= picture.view !== 'liquid' || distance > 45

    const arrived = isThere(picture.view, distance)
    if (arrived !== labelsShown) {
      labelsShown = arrived
      labels.set(arrived ? waiting : [])
    }
    labels.place(project, stage.size.width, stage.size.height)
  }

  // ---------- touch

  function touch(findNearest: FindNearest) {
    if (!picture) return
    if (picture.view === 'torch') {
      if (findNearest([SWITCH_AT, [SWITCH_AT[0], 14, SWITCH_AT[2] + 6]]) !== null) return onTap({ what: 'switch' })
      if (picture.jars && findNearest(jarsAt(picture.jars.count).map(x => [x, 6, BATTERY_AT[2]])) !== null) return onTap({ what: 'jar' })
      if (findNearest(WAYS_IN) !== null) onTap({ what: 'wire' })
      return
    }
    if (picture.view === 'battery') {
      const end = findNearest(ENDS)
      if (end !== null) onTap({ what: 'end', end: end === 0 ? 'minus' : 'plus' })
      return
    }
    if (picture.view === 'jar') return onTap({ what: 'jar' })
    if (picture.view === 'liquid' || picture.view === 'cut' || picture.electrons === 'hidden') return
    const places = inside.electronsAt()
    const near = places.map((_, i) => i).filter(i => Math.abs(places[i]![0]) < TAP_REACH && i !== picture!.followed)
    const found = findNearest(near.map(i => places[i]!))
    if (found !== null) onTap({ what: 'electron', electron: near[found]! })
  }

  const stopListening = listenToGestures(host, {
    onDrag: rig.drag,
    onZoom(factor) {
      rig.zoomBy(factor)
      onZoom(rig.zoom)
    },
    onTap: (x, y) => touch(nearestTo(x, y)),
  })

  stage.start()

  return {
    show(next: Picture) {
      picture = next
      inside.show(next)
      torch.show(next)
    },

    /** Forgets how the visitor had turned the picture. */
    straighten: () => rig.reset(),

    setLabels(next: readonly Label[]) {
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
