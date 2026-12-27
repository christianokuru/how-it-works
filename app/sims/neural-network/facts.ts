/** Questions the lesson asks about a network. The answers always come from running it. */
import { drawing, guessOf, labelOf, LAYER_SIZES, partsOf, runNetwork, TEST_COUNT, testDrawings } from './engine'
import type { LayerIndex, Part, Weights } from './engine'
import { FIRST_NEURON, SECOND_NEURON } from './lab'
import type { Lab } from './lab'

export const partsOfSelected = ({ weights, run, selected }: Lab): Part[] =>
  partsOf(weights.value, run.value, selected.value.layer, selected.value.neuron)

export const byEffect = (parts: readonly Part[]) =>
  [...parts].sort((a, b) => Math.abs(b.product) - Math.abs(a.product))

/** The one small sum being followed: pixel x weight. */
export const followedPart = (lab: Lab): Part => partsOfSelected(lab)[lab.input.value]!

/** How many neurons of a layer sent something. */
export const firingIn = ({ run }: Lab, level: 1 | 2) => run.value.outputs[level]!.filter(sent => sent > 0).length

const averagesOf = new WeakMap<Weights, number[]>()

/** How strongly the followed layer 2 neuron fires for each digit, on average, over the 250 unseen drawings. */
export function firingPerDigit({ trainedWeights }: Lab): number[] {
  const weights = trainedWeights.value
  const known = averagesOf.get(weights)
  if (known) return known
  const sums = Array.from({ length: LAYER_SIZES[3] }, () => 0)
  const counts = [...sums]
  for (const index of testDrawings) {
    const digit = labelOf(index)
    sums[digit]! += runNetwork(weights, drawing(index)).outputs[2]![SECOND_NEURON.neuron]!
    counts[digit]!++
  }
  const averages = sums.map((sum, digit) => sum / counts[digit]!)
  averagesOf.set(weights, averages)
  return averages
}

/** The three digits that make it fire the most, in counting order. */
export function favouriteDigits(lab: Lab): [number, number, number] {
  const averages = firingPerDigit(lab)
  const [a, b, c] = averages.map((_, digit) => digit).sort((a, b) => averages[b]! - averages[a]!)
  return [a!, b!, c!].sort() as [number, number, number]
}

/** What the followed layer 1 neuron sends to the followed layer 2 neuron. */
export const firstToSecond = ({ weights, run }: Lab): Part =>
  partsOf(weights.value, run.value, SECOND_NEURON.layer, SECOND_NEURON.neuron)[FIRST_NEURON.neuron]!

/** How many of the unseen drawings it calls by this digit. */
export const timesItSays = (weights: Weights, digit: number) =>
  testDrawings.filter(index => guessOf(runNetwork(weights, drawing(index))) === digit).length

export const testCount = TEST_COUNT
export const neuronsIn = (layer: LayerIndex) => LAYER_SIZES[layer + 1]!
