/** Turns the network's numbers into how bright and how strong things look. No drawing in here. */
import { biasIndex, LAYER_SIZES, neuronKey, partsOf, weightIndex } from './engine'
import type { LayerIndex, Run, Weights } from './engine'
import { NEURONS, WIRES } from './layout'
import type { Selection } from './layout'

/** What the visitor should look at. Everything else steps back. */
export type Focus = 'all' | 'pixels' | 'layer' | 'neuron' | 'connection' | 'sum'

export interface Picture {
  weights: Weights
  run: Run
  selected: Selection
  /** The input being followed: a pixel, or a neuron in the layer below. */
  input: number
  focus: Focus
  switchedOff: ReadonlySet<string>
}

/** Above 1 means "this is the one you are following", and turns it gold. */
const FOLLOWED = 2

const isSelected = ({ selected }: Picture, layer: number, neuron: number) =>
  selected.layer === layer && selected.neuron === neuron

const isZoomedIn = ({ focus }: Picture) => focus === 'neuron' || focus === 'connection'

const biggestOf = (values: Iterable<number>) => {
  let biggest = 1e-9
  for (const value of values) biggest = Math.max(biggest, Math.abs(value))
  return biggest
}

/** For every connection: its weight and its signal, both from -1 to 1. Written into `out` as weight, signal, (untouched). */
export function writeWires(picture: Picture, out: Float32Array) {
  const { weights, run, selected, focus, switchedOff } = picture
  const biggestWeight = [0, 0, 0]
  const biggestSignal = [1e-9, 1e-9, 1e-9]
  const weightOf = WIRES.map(({ layer, from, to }) => weights[weightIndex(layer, from, to)]!)
  const signalOf = WIRES.map(({ layer, from }, i) => weightOf[i]! * run.outputs[layer]![from]!)
  WIRES.forEach(({ layer }, i) => {
    biggestWeight[layer] = Math.max(biggestWeight[layer]!, Math.abs(weightOf[i]!))
    biggestSignal[layer] = Math.max(biggestSignal[layer]!, Math.abs(signalOf[i]!))
  })
  // Up close, a neuron is compared with itself, so its small signals can be seen too.
  const ownBiggest = biggestOf(partsOf(weights, run, selected.layer, selected.neuron).map(part => part.product))

  WIRES.forEach(({ layer, from, to }, i) => {
    const signal = signalOf[i]!
    const upClose = focus !== 'all' && isSelected(picture, layer, to)
    const share = Math.abs(signal) / (upClose ? ownBiggest : biggestSignal[layer]!)
    const cutOff = layer > 0 && switchedOff.has(neuronKey((layer - 1) as LayerIndex, from))
    out[i * 3] = weightOf[i]! / biggestWeight[layer]!
    out[i * 3 + 1] = cutOff ? 0 : Math.sign(signal) * Math.pow(share, upClose ? 0.7 : 1.9)
  })
}

/** How much each connection should stand out, from 0 to 1, or `FOLLOWED`. */
export function wireFocus(picture: Picture): Float32Array {
  const { focus, selected, input } = picture
  return Float32Array.from(WIRES, ({ layer, from, to }) => {
    if (focus === 'all') return 1
    if (focus === 'pixels') return 0.1
    if (focus === 'layer') return layer === selected.layer ? 0.8 : 0.12
    if (!isSelected(picture, layer, to)) return 0.012
    if (focus === 'connection') return from === input ? FOLLOWED : 0.1
    return 1
  })
}

/** How brightly each neuron glows, from 0 to 1. */
export function neuronGlow({ run }: Picture): Float32Array {
  const biggest = [1, 2].map(level => biggestOf(run.outputs[level]!))
  return Float32Array.from(NEURONS, ({ layer, neuron }) => {
    const sent = run.outputs[layer + 1]![neuron]!
    return layer === 2 ? Math.pow(sent, 0.7) : sent / biggest[layer]!
  })
}

/** How much each neuron should stand out, from 0 (hidden) to 1. */
export function neuronFocus(picture: Picture): Float32Array {
  const { focus, selected } = picture
  return Float32Array.from(NEURONS, ({ layer, neuron }) => {
    if (focus === 'all') return 1
    if (focus === 'pixels') return 0
    if (focus === 'layer') return layer === selected.layer ? 1 : 0.25
    if (isSelected(picture, layer, neuron)) return 1
    if (focus === 'sum') return 0
    if (layer === selected.layer - 1) return 0.8
    return layer === selected.layer ? 0.17 : 0.1
  })
}

/** Whether this is the one neuron the visitor went into. */
export const isEntered = (picture: Picture, { layer, neuron }: Selection) =>
  picture.focus !== 'all' && picture.focus !== 'layer' && isSelected(picture, layer, neuron)

export const pixelBrightness = (picture: Picture) => {
  if (picture.focus === 'sum') return 0.6
  return picture.selected.layer > 0 && isZoomedIn(picture) ? 0.3 : 1
}

/** The pixel being followed, if there is one. */
export const followedPixel = ({ focus, selected, input }: Picture) =>
  focus === 'pixels' || (focus === 'connection' && selected.layer === 0) ? input : null

/** The total of the selected neuron after 0, 1, 2… inputs. The bias comes in with the last one. */
export function runningTotals({ weights, run, selected }: Picture) {
  const totals = [0]
  for (const { product } of partsOf(weights, run, selected.layer, selected.neuron)) totals.push(totals.at(-1)! + product)
  const biggest = Math.max(0.3, biggestOf(totals))
  totals[LAYER_SIZES[selected.layer]]! += weights[biasIndex(selected.layer, selected.neuron)]!
  return { totals, biggest: Math.max(biggest, Math.abs(totals.at(-1)!)) }
}

/** How much each connection takes part in a correction, from 0 to 1. */
export function correctionStrength(directions: Float32Array): Float32Array {
  const sizes = WIRES.map(({ layer, from, to }) => Math.abs(directions[weightIndex(layer, from, to)]!))
  const biggest = [1e-9, 1e-9, 1e-9]
  WIRES.forEach(({ layer }, i) => {
    biggest[layer] = Math.max(biggest[layer]!, sizes[i]!)
  })
  return Float32Array.from(WIRES, ({ layer }, i) => Math.pow(sizes[i]! / biggest[layer]!, 0.8))
}
