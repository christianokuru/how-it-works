import { labelLooks } from '../core/labels'
import type { Label } from '../core/labels'
import type { Lab } from './lab'

const { plain: PLAIN } = labelLooks
const NAME = 'font-semibold text-highlighted'
const NAIL_NAMES = { iron: 'Iron', copper: 'Copper', aluminium: 'Aluminium' } as const

function tableLabels({ body, held, things }: Lab): Label[] {
  if (held.value) {
    return [
      { at: [-14, 26, 0], text: 'Pull', look: NAME },
      { at: [45, 14, 0], text: 'Push', look: NAME },
    ]
  }
  if (body.value?.kind !== 'nail') return []
  // The nail can move, so its name waits where it started.
  return [{ at: [20, -8, 14], text: `${NAIL_NAMES[things.value as keyof typeof NAIL_NAMES]} nail`, look: PLAIN }]
}

function patchLabels({ kind, picture, way }: Lab): Label[] {
  const labels: Label[] = [{ at: [20, -0.6, 0], text: kind.value === 'steel' ? 'Slice of a steel nail' : 'Slice of an iron nail', look: PLAIN }]
  const { pole } = picture.value
  if (pole) labels.push({ at: [20 - 13, 12.9, 0], text: `Magnet’s ${way.value === 1 ? 'north' : 'south'} pole`, look: NAME })
  return labels
}

/** Every piece of text in the 3D picture. */
export function sceneLabels(lab: Lab): Label[] {
  switch (lab.view.value) {
    case 'table': return tableLabels(lab)
    case 'patches': return patchLabels(lab)
    case 'atoms': return []
    case 'earth': return [
      { at: [0, 29.5, 0], text: 'North Pole', look: PLAIN },
      { at: [0, -29.5, 0], text: 'South Pole', look: PLAIN },
      { at: [15, 0.4, 3], text: 'Lagos', look: 'font-semibold text-warning' },
    ]
  }
}
