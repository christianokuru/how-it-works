import { above, labelLooks } from '../core/labels'
import type { Label } from '../core/labels'
import { WIRE_RADIUS } from '../electricity/crowd'
import { driftLabels, endSigns, switchLabel } from '../electricity/labels'
import { amps } from '../electricity/units'
import type { Lab } from './lab'
import { BATTERY_AT, LAMP_AT, METERS, PIECE_FROM, PIECE_TO, SWITCH_AT } from '../electricity/layout'

const { plain: PLAIN, big: BIG, number: NUMBER, ring: RING } = labelLooks

function torchLabels({ cells, gap, meters, flow, guess, socket }: Lab): Label[] {
  const labels: Label[] = [
    { at: above(BATTERY_AT, 25), text: socket.value ? 'AC supply' : cells.value.length > 1 ? 'Battery' : 'One cell', look: PLAIN },
    { at: above(LAMP_AT, 22), text: 'Bulb', look: PLAIN },
    switchLabel,
  ]
  if (!socket.value) labels.push(...endSigns(cells.value))
  if (gap.value) labels.push({ at: [(PIECE_FROM[0] + PIECE_TO[0]) / 2, 9, 0], text: gap.value === 'cut' ? 'Cut' : 'Plastic', look: BIG })
  if (meters.value) {
    const reading = amps(flow.value.current)
    METERS.forEach((at, i) => labels.push({ at: above(at, 14), text: i === 0 || guess.value !== null ? reading : '?', look: `${NUMBER} text-primary border-primary` }))
  }
  return labels
}

function insideLabels({ closed, socket, counting, countingPlace, crowd, isLoop, cells, realSpeed }: Lab): Label[] {
  const labels: Label[] = []
  if (closed.value && isLoop.value && !socket.value) {
    const forwards = cells.value.reduce<number>((sum, way) => sum + way, 0) >= 0
    labels.push(...driftLabels(crowd.value.wireRadius, forwards, !realSpeed.value))
  }
  if (counting.value) labels.push({ at: [countingPlace.value, WIRE_RADIUS + 0.55, 0], text: 'Count here', look: 'font-semibold text-warning' })
  return labels
}

/** Every piece of text in the 3D picture. */
export function sceneLabels(lab: Lab, ring: boolean): Label[] {
  const labels: Label[] = []
  if (ring) labels.push({ at: [SWITCH_AT[0], 14, SWITCH_AT[2] + 6], text: '', look: RING })
  if (lab.view.value === 'torch') labels.push(...torchLabels(lab))
  else if (lab.view.value === 'battery') labels.push(...endSigns(lab.cells.value))
  else if (lab.view.value !== 'ride') labels.push(...insideLabels(lab))
  return labels
}
