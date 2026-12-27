import type { Point } from '../core/types'
import { LAYER_SIZES } from './engine'
import type { LayerIndex } from './engine'

/** One neuron. Its layer is the layer of connections that lead into it. */
export interface Selection {
  layer: LayerIndex
  neuron: number
}

/** One connection between two neurons, or a pixel and a neuron. */
export interface Wire {
  layer: LayerIndex
  from: number
  to: number
}

const LAYERS = [0, 1, 2] as const

/** Height of the picture, layer 1, layer 2 and the answers. */
export const LEVELS = [-7, -1.6, 3, 7] as const

/** Steady scatter that looks random but is the same on every visit. */
const scatter = (index: number, layer: number, axis: number) => Math.sin(index * 12.9 + axis * 78.2 + layer * 37) * 0.5

const pixelAt = (index: number): Point =>
  [(index % 8 - 3.5) * 0.92, LEVELS[0], (Math.floor(index / 8) - 3.5) * 0.92]

const answerAt = (digit: number): Point => [(digit - 4.5) * 1.14, LEVELS[3], 0]

/** Spreads a layer's neurons over a disc, like seeds in a sunflower. */
function neuronAt(index: number, level: 1 | 2): Point {
  const angle = index * 2.39996
  const radius = (level === 1 ? 5.1 : 4.3) * Math.sqrt((index + 0.55) / LAYER_SIZES[level])
  return [
    Math.cos(angle) * radius + scatter(index, level, 1) * 0.3,
    LEVELS[level] + scatter(index, level, 2) * 0.8,
    Math.sin(angle) * radius * 0.85 + scatter(index, level, 3) * 0.3,
  ]
}

const count = (length: number) => Array.from({ length }, (_, i) => i)

/** Where everything is. Index 0 holds the pixels, 1 and 2 the neurons, 3 the answers. */
export const PLACES: readonly (readonly Point[])[] = [
  count(LAYER_SIZES[0]).map(pixelAt),
  count(LAYER_SIZES[1]).map(index => neuronAt(index, 1)),
  count(LAYER_SIZES[2]).map(index => neuronAt(index, 2)),
  count(LAYER_SIZES[3]).map(answerAt),
]

export const placeOfPixel = (index: number): Point => PLACES[0]![index]!
export const placeOfNeuron = ({ layer, neuron }: Selection): Point => PLACES[layer + 1]![neuron]!

export const NEURONS: readonly Selection[] = LAYERS.flatMap(layer =>
  count(LAYER_SIZES[layer + 1]!).map(neuron => ({ layer, neuron })))

export const WIRES: readonly Wire[] = NEURONS.flatMap(({ layer, neuron }) =>
  count(LAYER_SIZES[layer]).map(from => ({ layer, from, to: neuron })))
