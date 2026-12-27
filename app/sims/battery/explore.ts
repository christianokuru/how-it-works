import { createExplorer as createAnyExplorer } from '../core/explorer'
import type { Lab } from './lab'

/** From the whole circuit down to the ions. */
export const createExplorer = (lab: Lab) => createAnyExplorer(lab.view, lab.explore, [
  { name: 'Circuit', view: 'torch' },
  { name: 'Cells', view: 'jar' },
  { name: 'Ions', view: 'liquid' },
])
