import { computed, inject, provide, ref } from 'vue'
import type { InjectionKey } from 'vue'
import { PRACTICE_COUNT, scoreOf, TEST_COUNT } from './engine'
import type { Lab } from './lab'
import type { Selection } from './layout'
import type { View } from './scene'
import type { Focus } from './strengths'

/** From the whole system down to one neuron's sum. */
export const depths: readonly { name: string, view: View, focus: Focus }[] = [
  { name: 'System', view: 'system', focus: 'all' },
  { name: 'Layer', view: 'layer', focus: 'layer' },
  { name: 'Neuron', view: 'neuron', focus: 'neuron' },
  { name: 'Sum', view: 'sum', focus: 'sum' },
]
const NEURON = 2

/** Pinching past these goes one level in or out. */
const ZOOM_IN = 0.58
const ZOOM_OUT = 1.6

/** What we know about the visitor's own drawing: nothing yet, it was read right, they are labelling it, or teaching it. */
export type Teaching = 'unknown' | 'right' | 'labelling' | 'teaching'

export type Explorer = ReturnType<typeof createExplorer>

/** Free exploring: any depth, any moment of training, any neuron, any drawing. */
export function createExplorer(lab: Lab) {
  const depth = ref(0)
  const hinting = ref(false)
  const teaching = ref<Teaching>('unknown')
  const scoreBefore = ref(0)

  /** Goes to a depth. A new signal starts at the picture. Without one, everything stays lit. */
  const go = (next: number, newSignal = false) => {
    depth.value = Math.max(0, Math.min(depths.length - 1, next))
    const { view, focus } = depths[depth.value]!
    if (view === 'neuron' || view === 'sum') hinting.value = false
    lab.aim({ view, signal: [newSignal ? 0 : 3.4, 3.4], count: 'start' }, focus)
  }

  const enter = () => {
    lab.exploring.value = true
    lab.playing.value = false
    lab.changedWeights.value = null
    hinting.value = true
    go(0, true)
  }

  const explorer = {
    depth, hinting, teaching, scoreBefore, go, enter,
    isTeaching: computed(() => depth.value === 0 && lab.isOwnDrawing.value && (teaching.value === 'labelling' || teaching.value === 'teaching')),

    choose(neuron: Selection) {
      lab.selected.value = neuron
      go(Math.max(NEURON, depth.value))
    },

    zoomed(zoom: number) {
      if (zoom < ZOOM_IN && depth.value < depths.length - 1) go(depth.value + 1)
      else if (zoom > ZOOM_OUT && depth.value > 0) go(depth.value - 1)
    },

    showRandomDigit() {
      lab.showSample(PRACTICE_COUNT + Math.floor(Math.random() * TEST_COUNT))
      go(depth.value, true)
    },

    readDrawing(pixels: Float32Array) {
      lab.showDrawing(pixels, null, true)
      lab.switchedOff.value = new Set()
      lab.showCheckpoint(lab.lastCheckpoint.value)
      teaching.value = 'unknown'
      enter()
    },

    /** The visitor says what they drew, like the people who wrote the labels. */
    writeLabel(digit: number) {
      lab.label.value = digit
      scoreBefore.value = scoreOf(lab.weights.value)
      teaching.value = 'teaching'
    },

    forget() {
      lab.taughtWeights.value = null
      scoreBefore.value = scoreOf(lab.weights.value)
    },
  }
  return explorer
}

const explorerKey: InjectionKey<Explorer> = Symbol('neural network explorer')
export const provideExplorer = (explorer: Explorer) => provide(explorerKey, explorer)
export const useExplorer = () => inject(explorerKey)!
