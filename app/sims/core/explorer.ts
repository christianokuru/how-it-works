import { ref } from 'vue'
import type { Ref } from 'vue'
import { clampDepth, depthAfterZoom } from './depths'

export interface Depth<View> { name: string, view: View }
export type Explorer = ReturnType<typeof createExplorer<string>>

/** Free exploring: any depth. `prepare` puts everything in the visitor's hands. */
export function createExplorer<View extends string>(view: Ref<View>, prepare: () => void, depths: readonly Depth<View>[]) {
  const depth = ref(0)
  const go = (next: number) => {
    depth.value = clampDepth(next, depths.length)
    view.value = depths[depth.value]!.view
  }

  return {
    depth, go, depths,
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
