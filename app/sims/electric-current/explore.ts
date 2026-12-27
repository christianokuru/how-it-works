import { inject, provide, ref } from 'vue'
import type { InjectionKey } from 'vue'
import { clampDepth, depthAfterZoom } from '../core/depths'
import type { Lab, View } from './lab'

/** From the whole torch down to one electron. */
export const depths: readonly { name: string, view: View }[] = [
  { name: 'Circuit', view: 'torch' },
  { name: 'Wire', view: 'wire' },
  { name: 'Atoms', view: 'ride' },
]

export type Explorer = ReturnType<typeof createExplorer>

/** Free exploring: any depth, with every part of the torch in the visitor's hands. */
export function createExplorer(lab: Lab) {
  const depth = ref(0)
  const go = (next: number) => {
    depth.value = clampDepth(next, depths.length)
    lab.view.value = depths[depth.value]!.view
  }

  return {
    depth, go,
    enter() {
      lab.showStop({ view: 'torch', closed: true, electrons: 'moving', seeThrough: true })
      lab.exploring.value = true
      go(0)
    },
    zoomed(zoom: number) {
      const next = depthAfterZoom(zoom, depth.value, depths.length)
      if (next !== depth.value) go(next)
    },
  }
}

const explorerKey: InjectionKey<Explorer> = Symbol('electric current explorer')
export const provideExplorer = (explorer: Explorer) => provide(explorerKey, explorer)
export const useExplorer = () => inject(explorerKey)!
