import type { Label } from '../core/labels'
import { decimal } from '../core/text'
import type { Point } from '../core/types'
import { LAYER_SIZES } from './engine'
import { followedPart } from './facts'
import { FIRST_NEURON } from './lab'
import type { Lab } from './lab'
import { LEVELS, placeOfNeuron, placeOfPixel, PLACES } from './layout'

const PLAIN = 'text-muted'
const BIG = 'text-xl font-semibold text-highlighted'
const NUMBER = 'text-[15px] font-semibold bg-default/85 border rounded-md px-1.5 py-0.5'
const RING = 'size-7.5 after:absolute after:inset-0 after:rounded-full after:border-3 after:border-warning after:animate-tap-ring motion-reduce:after:animate-none'

const signLook = (value: number) => {
  if (Math.abs(value) < 0.005) return 'text-warning border-warning'
  return value < 0 ? 'text-error border-error' : 'text-primary border-primary'
}

const above = ([x, y, z]: Point, height: number): Point => [x, y + height, z]
const between = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]

export interface LabelOptions {
  /** The signal has reached the answers, so the guess can be shown. */
  answered: boolean
  /** Draws the eye to something that can be tapped. */
  ring: boolean
  /** Marks the right answer in gold. */
  marksLabel: boolean
  /** The visitor is choosing a layer 1 neuron. */
  picking: boolean
}

function answerLabels({ guess, label }: Lab, { answered, marksLabel }: LabelOptions): Label[] {
  return PLACES[3]!.map((place, digit) => {
    const look = digit === label.value && marksLabel ? 'text-xl font-semibold text-warning' : answered && digit === guess.value ? BIG : PLAIN
    return { at: above(place, 0.95), text: String(digit), look }
  })
}

const layerNames: Label[] = [
  { at: [-5.9, LEVELS[1] + 1.2, 0], text: `Layer 1: ${LAYER_SIZES[1]}`, look: PLAIN },
  { at: [-5.6, LEVELS[2] + 1, 0], text: `Layer 2: ${LAYER_SIZES[2]}`, look: PLAIN },
]

function neuronLabels({ selected }: Lab): Label[] {
  const { layer } = selected.value
  if (layer === 0) return []
  const below: Label = { at: [-4.4, LEVELS[layer] + 1.3, 0], text: `Layer ${layer}`, look: PLAIN }
  return layer === 1 ? [below] : [below, { at: above(placeOfNeuron(selected.value), 0.95), text: String(selected.value.neuron), look: BIG }]
}

/** The numbers along the one connection being followed. */
function connectionLabels(lab: Lab): Label[] {
  const { input, weight, product } = followedPart(lab)
  const { layer } = lab.selected.value
  const start = PLACES[layer]![lab.input.value]!
  const end = placeOfNeuron(lab.selected.value)
  const gold = `${NUMBER} text-warning border-warning`
  if (layer > 0) return [{ at: between(start, end), text: decimal(weight), look: gold }]
  return [
    { at: [start[0], start[1] - 0.1, start[2] + 0.8], text: decimal(input), look: gold },
    { at: between(start, end), text: `× ${decimal(weight)}`, look: gold },
    { at: above(end, 0.75), text: `= ${decimal(product)}`, look: `${NUMBER} ${signLook(product)}` },
  ]
}

function ringPlace({ exploring, selected, focus }: Lab): Point {
  if (exploring.value) return PLACES[1]![selected.value.layer === 0 ? selected.value.neuron : FIRST_NEURON.neuron]!
  return placeOfPixel(focus.value === 'connection' ? 10 : 33)
}

/** Every piece of text in the 3D picture. */
export function sceneLabels(lab: Lab, options: LabelOptions): Label[] {
  const { shot, focus, input, image, pickedNeuron, run } = lab
  const { view } = shot.value
  const labels: Label[] = []
  if (options.ring) labels.push({ at: above(ringPlace(lab), 0.4), text: '', look: RING })
  if (view === 'system') labels.push(...answerLabels(lab, options), ...layerNames)
  if (view === 'pixels') {
    const [x, y, z] = placeOfPixel(input.value)
    labels.push({ at: [x, y + 0.6, z - 0.9], text: decimal(image.value[input.value]!), look: `${NUMBER} text-warning border-warning` })
  }
  if (view === 'neuron') labels.push(...neuronLabels(lab))
  if (options.picking) {
    const sent = run.value.outputs[1]![pickedNeuron.value]!
    labels.push({ at: above(PLACES[1]![pickedNeuron.value]!, 0.65), text: decimal(sent), look: `${NUMBER} text-warning border-warning` })
  }
  if (focus.value === 'connection') labels.push(...connectionLabels(lab))
  return labels
}
