import { above, labelLooks } from '../core/labels'
import type { Label } from '../core/labels'
import type { Point } from '../core/types'
import { PLATES } from '../electricity/cell'
import { switchLabel } from '../electricity/labels'
import { BATTERY_AT, BULB_AT, DRY_LAYERS, JAR_PLATE, JAR_TOP, jarsAt, LAMP_AT, LIQUID_AT, SWITCH_AT } from '../electricity/layout'
import { PLATE_AT } from '../electricity/plates'
import type { Side } from '../electricity/plates'
import type { Lab } from './lab'

const { plain: PLAIN, big: BIG, ring: RING } = labelLooks
const NAME = 'font-semibold text-highlighted'
const [X, Y, Z] = BATTERY_AT

function tableLabels({ count, load }: Lab, ring: boolean): Label[] {
  const places = jarsAt(count.value)
  const labels: Label[] = [
    switchLabel,
    { at: [X, JAR_TOP + 14, Z], text: count.value === 1 ? 'One cell' : `Battery: ${count.value} cells`, look: PLAIN },
    { at: [places[0]! - JAR_PLATE - 7, JAR_TOP + 4, Z], text: '−', look: BIG },
    { at: [places.at(-1)! + JAR_PLATE + 7, JAR_TOP + 4, Z], text: '+', look: BIG },
    load.value === 'bulb' ? { at: above(LAMP_AT, 22), text: 'Bulb', look: PLAIN } : { at: [BULB_AT[0] - 22, 4, BULB_AT[2]], text: 'Bare wire', look: PLAIN },
  ]
  if (ring) labels.push({ at: [SWITCH_AT[0], 14, SWITCH_AT[2] + 6], text: '', look: RING })
  return labels
}

function jarLabels({ metals, cellPush }: Lab): Label[] {
  const [first, second] = metals.value
  const sign = Math.sign(cellPush.value)
  const signOf = (way: number) => way * sign === 0 ? '' : way * sign > 0 ? ' +' : ' −'
  return [
    { at: [X - JAR_PLATE, JAR_TOP + 5, Z], text: `${PLATES[first].name}${signOf(-1)}`, look: NAME },
    { at: [X + JAR_PLATE, JAR_TOP + 5, Z], text: `${PLATES[second].name}${signOf(1)}`, look: NAME },
    { at: [X, -10, Z + 12], text: 'Clay wall', look: PLAIN },
  ]
}

function liquidLabels({ only, open, charging, wired, dipped }: Lab): Label[] {
  const at = (x: number, y: number): Point => [LIQUID_AT[0] + x, LIQUID_AT[1] + y, LIQUID_AT[2]]
  const labels: Label[] = []
  const name = (side: Side, text: string, way: number) => {
    if (only.value && only.value !== side) return
    if (dipped.value[side]) labels.push({ at: at(way * (PLATE_AT + 1.5), -4.3), text, look: NAME })
  }
  name('minus', 'Zinc −', -1)
  name('plus', 'Copper +', 1)
  if (!only.value) labels.push({ at: at(0, -4.3), text: open.value ? 'Clay wall' : 'Glass wall', look: PLAIN })
  if (wired.value && !only.value) labels.push({ at: at(0, 5.2), text: charging.value ? 'Charger' : 'Wire', look: PLAIN })
  return labels
}

function cutLabels(): Label[] {
  const { can, mix, rod } = DRY_LAYERS
  return [
    { at: [X - 13, Y + can + 4, Z], text: 'Zinc can', look: NAME },
    { at: [X + 7, Y + mix * 0.55, Z + mix * 0.7], text: 'Black mix', look: NAME },
    { at: [X - 9, Y + rod * 0.6, Z + rod], text: 'Carbon rod', look: NAME },
    { at: [X + 12, Y - can - 4, Z + 4], text: 'Paste', look: NAME },
    { at: [X - 26, Y + 6, Z], text: '−', look: BIG },
    { at: [X + 27, Y + 6, Z], text: '+', look: BIG },
  ]
}

/** Every piece of text in the 3D picture. */
export function sceneLabels(lab: Lab, ring: boolean): Label[] {
  switch (lab.view.value) {
    case 'jar': return jarLabels(lab)
    case 'liquid': return liquidLabels(lab)
    case 'cut': return cutLabels()
    default: return tableLabels(lab, ring)
  }
}
