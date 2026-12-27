import { createExplorer as createAnyExplorer } from '../core/explorer'
import type { Lab } from './lab'

/** From the table down to the atoms. */
export const createExplorer = (lab: Lab) => createAnyExplorer(lab.view, lab.explore, [
  { name: 'Table', view: 'table' },
  { name: 'Domains', view: 'patches' },
  { name: 'Atoms', view: 'atoms' },
])
