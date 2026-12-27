import { labelLooks } from '../core/labels'
import type { Label } from '../core/labels'
import type { Cell } from './engine'
import { BATTERY_AT, CELL_LENGTH, SWITCH_AT } from './layout'

/** The sign at each end of the battery. A cell that was turned round swaps them. */
export function endSigns(cells: readonly Cell[]): Label[] {
  const length = cells.length * CELL_LENGTH
  const start = BATTERY_AT[0] - CELL_LENGTH
  const [x, y, z] = [start, BATTERY_AT[1] + 14, BATTERY_AT[2]]
  return [
    { at: [x - 3, y, z], text: cells[0] === 1 ? '−' : '+', look: labelLooks.big },
    { at: [x + length + 3, y, z], text: cells.at(-1) === 1 ? '+' : '−', look: labelLooks.big },
  ]
}

export const switchLabel: Label = { at: [SWITCH_AT[0] + 26, 0, SWITCH_AT[2] + 4], text: 'Switch', look: labelLooks.plain }

/** Under a wire seen from inside: which end is which, and the name of the arrow that shows the drift. */
export function driftLabels(wireRadius: number, forwards: boolean, named = true): Label[] {
  const y = -wireRadius - 1.6
  const labels: Label[] = [
    { at: [-3.6, y, 0], text: forwards ? '− end' : '+ end', look: labelLooks.plain },
    { at: [3.6, y, 0], text: forwards ? '+ end' : '− end', look: labelLooks.plain },
  ]
  if (named) labels.push({ at: [0, y, 0], text: 'Drift', look: 'font-semibold text-primary' })
  return labels
}
