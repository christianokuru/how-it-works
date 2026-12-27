import { createExplorer as createTorchExplorer } from '../electricity/explore'
import type { Depth } from '../electricity/explore'
import type { Lab } from './lab'

/** From the whole circuit down to the ions. */
const depths: readonly Depth[] = [
  { name: 'Circuit', view: 'torch' },
  { name: 'Cells', view: 'jar' },
  { name: 'Ions', view: 'liquid' },
]
export const createExplorer = (lab: Lab) => createTorchExplorer(lab.view, lab.explore, depths)
