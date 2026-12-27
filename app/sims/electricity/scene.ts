import { createGlowPicture } from '../core/looks'
import type { Shot } from '../core/camera'
import type { FindNearest } from '../core/view'
import { createWorld } from '../core/world'
import { WIRE_RADIUS } from './crowd'
import type { Crowd } from './crowd'
import { createInside, TAP_REACH } from './inside'
import { BATTERY_AT, ENDS, jarsAt, LIQUID_AT, SWITCH_AT, WAYS_IN } from './layout'
import type { End, Live, Picture } from './picture'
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

const START_DISTANCE = 260

/** The 3D torch, from the table down to one electron. It only draws: it is told what to show, and reports what the visitor touches. */
export function createScene(host: HTMLElement, { calm, live, biggest, onTap, onZoom }: SceneOptions) {
  let picture: Picture | null = null
  const world = createWorld(host, { calm, startDistance: START_DISTANCE, shot: () => picture && shotOf(picture), draw, onTap: touch, onZoom })
  const { scene, camera, fit } = world
  const glowPicture = createGlowPicture()
  const torch = createTorch(scene, glowPicture)
  const inside = createInside(scene, glowPicture, biggest)
  const liquid = createLiquid(scene, glowPicture)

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

  function draw(seconds: number, now: number, distance: number) {
    if (!picture) return
    torch.draw(picture, live, seconds, distance, calm)
    const isClose = distance < 90
    const isWire = picture.view === 'wire' || picture.view === 'ride' || picture.view === 'bulb' || (picture.view === 'torch' && !picture.jars)
    inside.visible = isClose && isWire
    if (inside.visible) inside.draw(picture, live, camera, seconds, now)

    liquid.group.visible = picture.view === 'liquid' && distance < 45
    if (liquid.group.visible) liquid.draw(picture, camera, seconds, calm)
    // The table would shine through the liquid.
    torch.group.visible &&= picture.view !== 'liquid' || distance > 45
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

  return {
    show(next: Picture) {
      picture = next
      inside.show(next)
      torch.show(next)
    },

    straighten: world.straighten,
    setLabels: world.setLabels,
    dispose: world.dispose,
  }
}
