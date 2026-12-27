import { beforeAll, describe, expect, it } from 'vitest'
import {
  biasIndex, blame, chancesOf, CHECKPOINT_ROUNDS, drawing, guessOf, labelOf, moveWeights, neuronKey,
  partsOf, runNetwork, scoreOf, testDrawings, train, WEIGHT_COUNT, weightIndex,
} from '../../app/sims/neural-network/engine'
import type { Checkpoint } from '../../app/sims/neural-network/engine'

// The lesson follows this drawing and this neuron. Its text quotes these numbers.
const DRAWING = 1202
const NEURON_3 = 2
const GOLD_PIXEL = 3

let checkpoints: Checkpoint[]
let before: Checkpoint
let after: Checkpoint
const image = drawing(DRAWING)

beforeAll(() => {
  checkpoints = [...train()].filter(step => step !== null)
  before = checkpoints[0]!
  after = checkpoints.at(-1)!
})

describe('the network', () => {
  it('has 4,928 weights and 90 biases', () => {
    expect(WEIGHT_COUNT).toBe(5018)
    expect(before.weights).toHaveLength(5018)
  })

  it('keeps every weight and bias in its own place', () => {
    const places = new Set<number>()
    const sizes = [64, 48, 32, 10]
    for (const layer of [0, 1, 2] as const) {
      for (let to = 0; to < sizes[layer + 1]!; to++) {
        places.add(biasIndex(layer, to))
        for (let from = 0; from < sizes[layer]!; from++) places.add(weightIndex(layer, from, to))
      }
    }
    expect(places.size).toBe(5018)
    expect(Math.max(...places)).toBe(5017)
  })

  it('gives chances that add up to 100%', () => {
    const chances = chancesOf(runNetwork(after.weights, image))
    expect(chances.reduce((sum, chance) => sum + chance, 0)).toBeCloseTo(1, 5)
  })

  it('makes each total from its parts and its bias', () => {
    const run = runNetwork(after.weights, image)
    for (const layer of [0, 1, 2] as const) {
      const products = partsOf(after.weights, run, layer, 5).reduce((sum, part) => sum + part.product, 0)
      expect(products + after.weights[biasIndex(layer, 5)]!).toBeCloseTo(run.totals[layer]![5]!, 4)
    }
  })

  it('sends 0 from a neuron that is switched off', () => {
    const run = runNetwork(after.weights, image, new Set([neuronKey(0, NEURON_3)]))
    expect(run.totals[0]![NEURON_3]).toBeGreaterThan(0)
    expect(run.outputs[1]![NEURON_3]).toBe(0)
  })
})

describe('the numbers the lesson quotes', () => {
  it('saves 29 copies while training', () => {
    expect(checkpoints).toHaveLength(29)
    expect(checkpoints.map(checkpoint => checkpoint.round)).toEqual(CHECKPOINT_ROUNDS)
  })

  it('scores 6.8% before training and 91% to 96% after', () => {
    expect(before.score).toBeCloseTo(0.068, 5)
    expect(after.score).toBeGreaterThanOrEqual(0.91)
    expect(after.score).toBeLessThanOrEqual(0.96)
  })

  it('calls the drawing of a 3 a 6 at first, and a 3 in the end', () => {
    expect(labelOf(DRAWING)).toBe(3)
    const first = runNetwork(before.weights, image)
    const last = runNetwork(after.weights, image)
    expect(guessOf(first)).toBe(6)
    expect(chancesOf(first)[3]).toBeCloseTo(0.079, 3)
    expect(guessOf(last)).toBe(3)
    expect(chancesOf(last)[3]).toBeGreaterThan(0.98)
  })

  it('fires 27 of the 48 layer 1 neurons at first', () => {
    const sent = runNetwork(before.weights, image).outputs[1]!
    expect(sent.filter(value => value > 0)).toHaveLength(27)
  })

  it('teaches neuron 3 to fire for a stroke across the top', () => {
    const totalOf = (checkpoint: Checkpoint) => runNetwork(checkpoint.weights, image).totals[0]![NEURON_3]!
    const goldOf = (checkpoint: Checkpoint) => checkpoint.weights[weightIndex(0, GOLD_PIXEL, NEURON_3)]!
    expect(totalOf(before)).toBeCloseTo(-0.27, 2)
    expect(totalOf(after)).toBeCloseTo(2.53, 1)
    expect(goldOf(before)).toBeCloseTo(0.32, 2)
    expect(goldOf(after)).toBeCloseTo(0.72, 1)
  })

  it('gives every visitor the same network', () => {
    const again = train().next().value as Checkpoint
    expect(again.weights).toEqual(before.weights)
  })
})

describe('learning from a mistake', () => {
  it('blames each weight the same way a small test by hand does', () => {
    const directions = blame(before.weights, image, 3)
    // Doubles, because the change is too small to measure with the network's own numbers.
    const measure = (index: number, change: number) => {
      const weights = Float64Array.from(before.weights) as unknown as Float32Array
      weights[index]! += change
      return Math.log(chancesOf(runNetwork(weights, image))[3]!)
    }
    // Neuron 2 is only 0.0003 away from the line between firing and staying quiet, so a bigger change would switch it and spoil the comparison.
    const change = 1e-4
    for (let index = 0; index < WEIGHT_COUNT; index++) {
      const slope = (measure(index, change) - measure(index, -change)) / (2 * change)
      expect(Math.abs(slope - directions[index]!)).toBeLessThan(2e-3)
    }
  })

  it('raises the right answer with every step, without changing the original', () => {
    const original = before.weights.slice()
    let weights = before.weights
    let last = chancesOf(runNetwork(weights, image))[3]!
    for (let step = 0; step < 8; step++) {
      weights = moveWeights(weights, blame(weights, image, 3), 0.03)
      const now = chancesOf(runNetwork(weights, image))[3]!
      expect(now).toBeGreaterThan(last)
      last = now
    }
    expect(guessOf(runNetwork(weights, image))).toBe(3)
    expect(before.weights).toEqual(original)
  })

  it('does badly on other digits when it only practises on one', () => {
    let weights = before.weights
    for (let step = 0; step < 14; step++) weights = moveWeights(weights, blame(weights, image, 3), 0.03)
    const calledThree = testDrawings.filter(index => guessOf(runNetwork(weights, drawing(index))) === 3)
    expect(calledThree.length).toBeGreaterThan(200)
    expect(scoreOf(weights)).toBeLessThan(0.2)
  })
})
