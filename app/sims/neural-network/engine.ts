/**
 * The maths behind "How does a neural network work?".
 * A real network: 64 pixels in, 48 + 32 neurons, 10 answers.
 *
 * No drawing and no page code in here. The lesson text depends on these exact numbers,
 * so the order of every random number and every sum matters.
 */
import { PACKED_LABELS, PACKED_PIXELS } from './data'

export const LAYER_SIZES = [64, 48, 32, 10] as const
export const PRACTICE_COUNT = 1000
export const TEST_COUNT = 250

/** Drawings the network looks at before each small change to its weights. */
export const BATCH_SIZE = 20

/** The rounds of training where we keep a copy of the network, for the timeline. */
export const CHECKPOINT_ROUNDS = [0, 1, 2, 3, 5, 8, 12, 17, 23, 30, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200]

const IMAGE_SIDE = 8
const PIXELS = LAYER_SIZES[0]
const CONNECTED_LAYERS = [0, 1, 2] as const
const ANSWER_LAYER = 2

/** 0: pixels to layer 1. 1: layer 1 to layer 2. 2: layer 2 to the answers. */
export type LayerIndex = typeof CONNECTED_LAYERS[number]

/** Every weight and bias of one network, in one list. */
export type Weights = Float32Array

/** What happened inside the network for one drawing. */
export interface Run {
  /** The numbers each layer sends on. Index 0 is the drawing, index 3 the answers as chances from 0 to 1. */
  outputs: Float32Array[]
  /** The total of each neuron before it decides whether to fire. Index 0 is layer 1. */
  totals: Float32Array[]
}

export interface Checkpoint {
  round: number
  weights: Weights
  /** Share of the test drawings it gets right, from 0 to 1. */
  score: number
}

/** One small sum going into a neuron: input x weight = product. */
export interface Part {
  from: number
  input: number
  weight: number
  product: number
}

// ---------- drawings

const labels = Array.from(PACKED_LABELS, Number)

const pixels = (() => {
  const packed = atob(PACKED_PIXELS)
  const unpacked = new Float32Array(packed.length * 2)
  for (let i = 0; i < packed.length; i++) {
    const pair = packed.charCodeAt(i)
    unpacked[i * 2] = (pair >> 4) / 15
    unpacked[i * 2 + 1] = (pair & 15) / 15
  }
  return unpacked
})()

/** The 64 pixels of one drawing, from 0 (black) to 1 (white). */
export const drawing = (index: number): Float32Array => pixels.slice(index * PIXELS, (index + 1) * PIXELS)

/** The digit a person wrote down for this drawing. */
export const labelOf = (index: number): number => labels[index]!

/** Every drawing the network never practises on. */
export const testDrawings: readonly number[] = Array.from({ length: TEST_COUNT }, (_, i) => PRACTICE_COUNT + i)

// ---------- where each layer's weights and biases start in the list

const weightStart: number[] = []
const biasStart: number[] = []
export const WEIGHT_COUNT = CONNECTED_LAYERS.reduce<number>((start, layer) => {
  const connections = LAYER_SIZES[layer]! * LAYER_SIZES[layer + 1]!
  weightStart[layer] = start
  biasStart[layer] = start + connections
  return start + connections + LAYER_SIZES[layer + 1]!
}, 0)

/** Where to find the weight between two neurons. */
export const weightIndex = (layer: LayerIndex, from: number, to: number): number =>
  weightStart[layer]! + to * LAYER_SIZES[layer] + from

export const biasIndex = (layer: LayerIndex, neuron: number): number => biasStart[layer]! + neuron

// ---------- using the network

/** Names one neuron, so it can be switched off. */
export const neuronKey = (layer: LayerIndex, neuron: number): string => `${layer}-${neuron}`

/** Turns the answers' totals into chances that add up to 1 (softmax). */
function toChances(totals: Float32Array): Float32Array {
  // Taking away the biggest total first keeps the powers small enough for a computer.
  const biggest = Math.max(...totals)
  const chances = new Float32Array(totals.length)
  let sum = 0
  for (let i = 0; i < totals.length; i++) sum += chances[i] = Math.exp(totals[i]! - biggest)
  for (let i = 0; i < totals.length; i++) chances[i]! /= sum
  return chances
}

/** Sends one drawing through the network: multiply, add, decide, layer by layer. */
export function runNetwork(weights: Weights, image: Float32Array, switchedOff?: ReadonlySet<string>): Run {
  const outputs = [image]
  const totals: Float32Array[] = []
  for (const layer of CONNECTED_LAYERS) {
    const inputs = outputs[layer]!
    const inputCount = LAYER_SIZES[layer]
    const neuronCount = LAYER_SIZES[layer + 1]!
    const layerTotals = new Float32Array(neuronCount)
    const sent = new Float32Array(neuronCount)
    for (let neuron = 0; neuron < neuronCount; neuron++) {
      const first = weightStart[layer]! + neuron * inputCount
      let total = weights[biasStart[layer]! + neuron]!
      for (let i = 0; i < inputCount; i++) total += weights[first + i]! * inputs[i]!
      layerTotals[neuron] = total
      const fires = total > 0 && !switchedOff?.has(neuronKey(layer, neuron))
      sent[neuron] = fires ? total : 0
    }
    totals.push(layerTotals)
    outputs.push(layer === ANSWER_LAYER ? toChances(layerTotals) : sent)
  }
  return { outputs, totals }
}

/** The answers as chances from 0 to 1, one per digit. */
export const chancesOf = (run: Run): Float32Array => run.outputs[ANSWER_LAYER + 1]!

/** The position of the biggest number. For the answers, that is the network's guess. */
export const indexOfBiggest = (values: Float32Array): number => values.indexOf(Math.max(...values))

export const guessOf = (run: Run): number => indexOfBiggest(chancesOf(run))

/** Share of the 250 test drawings it gets right, from 0 to 1. */
export function scoreOf(weights: Weights): number {
  const right = testDrawings.filter(index => guessOf(runNetwork(weights, drawing(index))) === labelOf(index))
  return right.length / TEST_COUNT
}

/** Every small sum that goes into one neuron. */
export function partsOf(weights: Weights, run: Run, layer: LayerIndex, neuron: number): Part[] {
  return Array.from(run.outputs[layer]!, (input, from) => {
    const weight = weights[weightIndex(layer, from, neuron)]!
    return { from, input, weight, product: input * weight }
  })
}

// ---------- learning

/**
 * Backpropagation: starts from the push each answer needs and works down the layers,
 * adding up how much each weight took part. Results are added into `directions`.
 */
function backpropagate(weights: Weights, outputs: Float32Array[], answerPush: Float32Array, directions: Float32Array) {
  let push = answerPush
  for (const layer of [2, 1, 0] as const) {
    const inputs = outputs[layer]!
    const inputCount = LAYER_SIZES[layer]
    const pushBelow = new Float32Array(inputCount)
    for (let neuron = 0; neuron < LAYER_SIZES[layer + 1]!; neuron++) {
      const neuronPush = push[neuron]!
      if (!neuronPush) continue
      directions[biasStart[layer]! + neuron]! += neuronPush
      const first = weightStart[layer]! + neuron * inputCount
      for (let i = 0; i < inputCount; i++) {
        directions[first + i]! += neuronPush * inputs[i]!
        pushBelow[i]! += neuronPush * weights[first + i]!
      }
    }
    // A quiet neuron sent 0, so it had no part in the mistake. Pixels are not neurons, so they are left alone.
    if (layer > 0) {
      for (let i = 0; i < inputCount; i++) if (inputs[i]! <= 0) pushBelow[i] = 0
    }
    push = pushBelow
  }
}

/** For one labelled drawing: which way, and how strongly, each weight should move so the right answer gets a bigger share. */
export function blame(weights: Weights, image: Float32Array, label: number): Float32Array {
  const directions = new Float32Array(WEIGHT_COUNT)
  const run = runNetwork(weights, image)
  const push = chancesOf(run).map((chance, digit) => (digit === label ? 1 : 0) - chance)
  backpropagate(weights, run.outputs, push, directions)
  return directions
}

/** Moves every weight a little in the given directions. Returns a new network and leaves the old one as it was. */
export const moveWeights = (weights: Weights, directions: Float32Array, stepSize: number): Weights =>
  weights.map((weight, i) => weight + stepSize * directions[i]!)

// ---------- training from nothing

/** The same "random" numbers every time, so every visitor meets the same network. */
function createRandom(seed: number) {
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  /** Close to a bell curve: most values near 0, a few far away. */
  const bell = () => {
    let sum = 0
    for (let i = 0; i < 6; i++) sum += next()
    return (sum - 3) * 1.414
  }
  const wholeBelow = (limit: number) => Math.floor(next() * limit)
  return { next, bell, wholeBelow }
}

type Random = ReturnType<typeof createRandom>

function randomWeights(random: Random): Weights {
  const spread = [0.13, 0.17, 0.2] as const
  const weights = new Float32Array(WEIGHT_COUNT)
  for (const layer of CONNECTED_LAYERS) {
    for (let i = weightStart[layer]!; i < biasStart[layer]!; i++) weights[i] = random.bell() * spread[layer]
  }
  return weights
}

/** Moves a drawing sideways or up and down by whole pixels. */
function shift(image: Float32Array, right: number, down: number): Float32Array {
  const moved = new Float32Array(PIXELS)
  for (let row = 0; row < IMAGE_SIDE; row++) {
    for (let column = 0; column < IMAGE_SIDE; column++) {
      const fromRow = row - down
      const fromColumn = column - right
      const inside = fromRow >= 0 && fromRow < IMAGE_SIDE && fromColumn >= 0 && fromColumn < IMAGE_SIDE
      if (inside) moved[row * IMAGE_SIDE + column] = image[fromRow * IMAGE_SIDE + fromColumn]!
    }
  }
  return moved
}

/** A random practice drawing. Half of them are shifted a little, so the network can't rely on exact positions. */
function pickPractice(random: Random) {
  const index = random.wholeBelow(PRACTICE_COUNT)
  const image = drawing(index)
  if (random.next() >= 0.5) return { image, label: labelOf(index) }
  const right = random.wholeBelow(3) - 1
  const down = random.wholeBelow(3) - 1
  return { image: shift(image, right, down), label: labelOf(index) }
}

/** The Adam method: remembers recent changes, so the weights move steadily instead of jumping about. */
function createOptimiser() {
  const stepSize = 0.004
  const shrink = 0.0015
  const average = new Float32Array(WEIGHT_COUNT)
  const averageSquare = new Float32Array(WEIGHT_COUNT)
  return (weights: Weights, slopes: Float32Array, round: number) => {
    const averageScale = 1 - Math.pow(0.9, round)
    const squareScale = 1 - Math.pow(0.99, round)
    for (let i = 0; i < WEIGHT_COUNT; i++) {
      const slope = slopes[i]! + weights[i]! * shrink
      average[i] = 0.9 * average[i]! + 0.1 * slope
      averageSquare[i] = 0.99 * averageSquare[i]! + 0.01 * slope * slope
      weights[i]! -= stepSize * average[i]! / averageScale / (Math.sqrt(averageSquare[i]! / squareScale) + 1e-8)
    }
  }
}

/**
 * Trains a new network from random weights. It yields a copy at each checkpoint, and `null`
 * in between, so the caller can take a break and keep the page smooth.
 */
export function* train(): Generator<Checkpoint | null, void, void> {
  const random = createRandom(7)
  const weights = randomWeights(random)
  const optimise = createOptimiser()
  const slopes = new Float32Array(WEIGHT_COUNT)
  const save = (round: number): Checkpoint => ({ round, weights: weights.slice(), score: scoreOf(weights) })

  yield save(0)
  const lastRound = CHECKPOINT_ROUNDS.at(-1)!
  for (let round = 1; round <= lastRound; round++) {
    slopes.fill(0)
    for (let i = 0; i < BATCH_SIZE; i++) {
      const { image, label } = pickPractice(random)
      const { outputs } = runNetwork(weights, image)
      const mistake = outputs[ANSWER_LAYER + 1]!.map((chance, digit) => (chance - (digit === label ? 1 : 0)) / BATCH_SIZE)
      backpropagate(weights, outputs, mistake, slopes)
    }
    optimise(weights, slopes, round)
    if (CHECKPOINT_ROUNDS.includes(round)) yield save(round)
    else if (round % 10 === 0) yield null
  }
}
