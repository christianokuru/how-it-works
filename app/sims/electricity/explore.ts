import { createExplorer as createAnyExplorer } from '../core/explorer'
import type { Depth } from '../core/explorer'
import type { Ref } from 'vue'
import type { View } from './picture'

/** From the whole torch down to one electron. */
const wireDepths: readonly Depth<View>[] = [
  { name: 'Circuit', view: 'torch' },
  { name: 'Wire', view: 'wire' },
  { name: 'Atoms', view: 'ride' },
]
export const createExplorer = (view: Ref<View>, prepare: () => void) => createAnyExplorer(view, prepare, wireDepths)
