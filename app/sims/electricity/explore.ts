import { ref } from 'vue'
import type { Ref } from 'vue'
import { clampDepth, depthAfterZoom } from '../core/depths'
import type { View } from './picture'

/** From the whole torch down to one electron. */
export const depths: readonly { name: string, view: View }[] = [
  { name: 'Circuit', view: 'torch' },
  { name: 'Wire', view: 'wire' },
  { name: 'Atoms', view: 'ride' },
]

export type Explorer = ReturnType<typeof createExplorer>

/** Free exploring: any depth. `prepare` puts everything in the visitor's hands. */
export function createExplorer(view: Ref<View>, prepare: () => void) {
  const depth = ref(0)
  const go = (next: number) => {
    depth.value = clampDepth(next, depths.length)
    view.value = depths[depth.value]!.view
  }

  return {
    depth, go,
    enter() {
      prepare()
      go(0)
    },
    zoomed(zoom: number) {
      const next = depthAfterZoom(zoom, depth.value, depths.length)
      if (next !== depth.value) go(next)
    },
  }
}
