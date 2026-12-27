import { createExplorer as createTorchExplorer } from '../electricity/explore'
import type { Lab } from './lab'

/** Free exploring, with every part of the torch in the visitor's hands. */
export const createExplorer = (lab: Lab) => createTorchExplorer(lab.view, () => {
  lab.showStop({ view: 'torch', closed: true, electrons: 'moving', seeThrough: true })
  lab.exploring.value = true
})
