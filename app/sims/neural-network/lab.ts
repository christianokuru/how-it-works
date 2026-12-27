import { computed, inject, provide, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import {
  biasIndex, blame, chancesOf, drawing, guessOf, indexOfBiggest, labelOf, moveWeights, neuronKey, runNetwork, scoreOf, weightIndex,
} from './engine'
import type { Checkpoint, Weights } from './engine'
import type { Selection } from './layout'
import type { Tint, View } from './scene'
import type { Focus, Picture } from './strengths'

/** The drawing of a 3 that the whole lesson follows. */
const LESSON_DRAWING = 1202
/** The two neurons the lesson goes inside: neuron 3 in layer 1, and neuron 32 in layer 2. */
export const FIRST_NEURON: Selection = { layer: 0, neuron: 2 }
export const SECOND_NEURON: Selection = { layer: 1, neuron: 31 }
/** The layer 1 neuron whose number is shown before the visitor picks one. */
const FIRST_PICK = 12

/** What to look at, and what the signal should do. */
export interface Shot {
  view: View
  /** Where the signal starts and stops: 0 is the picture, 3 is the answers, -1 means there is none. */
  signal: readonly [from: number, to: number]
  tint?: Tint
  /** Inside a neuron: add the inputs up from the start, or show them all added. */
  count?: 'start' | 'end'
}

export interface Look extends Shot {
  focus: Focus
  /** The neuron the visitor is following. Layer 1's neuron 3 unless a stop says otherwise. */
  selected?: Selection
  /** Which input of that neuron to follow. */
  input?: (lab: Lab) => number
  /** Use the trained network. */
  trained?: boolean
}

export type Lab = ReturnType<typeof createLab>

/** Everything that can change while a visitor plays with the network. The scene and the panels only read from it. */
export function createLab() {
  const checkpoints = shallowRef<readonly Checkpoint[]>([])
  const checkpoint = ref(0)
  /** The visitor's own version of the weights, inside one stop. */
  const changedWeights = shallowRef<Weights | null>(null)
  /** The network after the visitor taught it. It stays until they press Forget. */
  const taughtWeights = shallowRef<Weights | null>(null)
  const exploring = ref(false)

  const image = shallowRef(drawing(LESSON_DRAWING))
  /** The digit a person said it is. Null when nobody has said yet. */
  const label = ref<number | null>(labelOf(LESSON_DRAWING))
  const isOwnDrawing = ref(false)

  const selected = shallowRef(FIRST_NEURON)
  const input = ref(0)
  const pickedNeuron = ref(FIRST_PICK)
  const switchedOff = shallowRef<ReadonlySet<string>>(new Set())
  const focus = ref<Focus>('all')
  const shot = shallowRef<Shot>({ view: 'system', signal: [-1, -1] })
  /** The latest correction, for the gold signal that runs down. */
  const correction = shallowRef<Float32Array | null>(null)
  /** How many inputs the open neuron has added up so far. */
  const counted = ref(0)
  /** The training is playing like a film. */
  const playing = ref(false)

  const lastCheckpoint = computed(() => checkpoints.value.length - 1)
  const isTrained = computed(() => checkpoint.value === lastCheckpoint.value)
  const untrainedWeights = computed(() => checkpoints.value[0]!.weights)
  const trainedWeights = computed(() => checkpoints.value.at(-1)!.weights)
  const isTaught = computed(() => exploring.value && isTrained.value && taughtWeights.value !== null)
  const ownWeights = computed(() => isTaught.value ? taughtWeights.value : changedWeights.value)
  const weights = computed(() => ownWeights.value ?? checkpoints.value[checkpoint.value]!.weights)

  const run = computed(() => runNetwork(weights.value, image.value, switchedOff.value))
  const chances = computed(() => chancesOf(run.value))
  const guess = computed(() => guessOf(run.value))
  const score = computed(() => ownWeights.value ? scoreOf(ownWeights.value) : checkpoints.value[checkpoint.value]!.score)
  const total = computed(() => run.value.totals[selected.value.layer]![selected.value.neuron]!)
  const bias = computed(() => weights.value[biasIndex(selected.value.layer, selected.value.neuron)]!)
  const isSwitchedOff = computed(() => switchedOff.value.has(neuronKey(selected.value.layer, selected.value.neuron)))
  /** The same drawing, seen by the network before any training. */
  const untrainedRun = computed(() => runNetwork(untrainedWeights.value, image.value))

  const picture = computed<Picture>(() => ({
    weights: weights.value,
    run: run.value,
    selected: selected.value,
    input: input.value,
    focus: focus.value,
    switchedOff: switchedOff.value,
  }))

  const showCheckpoint = (index: number) => {
    checkpoint.value = Math.max(0, Math.min(lastCheckpoint.value, index))
  }

  const showDrawing = (pixels: Float32Array, digit: number | null, own = false) => {
    image.value = pixels
    label.value = digit
    isOwnDrawing.value = own
  }

  /** Teaches a network one drawing: every weight moves a little towards the right answer. */
  const correct = (from: Weights, digit: number, stepSize: number) => {
    correction.value = blame(from, image.value, digit)
    return moveWeights(from, correction.value, stepSize)
  }

  const lab = {
    checkpoints, checkpoint, changedWeights, taughtWeights, exploring, image, label, isOwnDrawing,
    selected, input, pickedNeuron, switchedOff, focus, shot, correction, counted, playing,
    lastCheckpoint, isTaught, untrainedWeights, trainedWeights, weights, run, chances, guess, score, total, bias, isSwitchedOff, untrainedRun, picture,
    showCheckpoint, showDrawing,

    aim(next: Shot, nextFocus: Focus) {
      focus.value = nextFocus
      shot.value = next
    },

    /** Puts everything back the way the lesson needs it, then shows one stop. */
    showStop(look: Look) {
      exploring.value = playing.value = false
      changedWeights.value = correction.value = null
      switchedOff.value = new Set()
      pickedNeuron.value = FIRST_PICK
      selected.value = look.selected ?? FIRST_NEURON
      showDrawing(drawing(LESSON_DRAWING), labelOf(LESSON_DRAWING))
      showCheckpoint(look.trained ? lastCheckpoint.value : 0)
      if (look.input) input.value = look.input(lab)
      lab.aim({ ...look }, look.focus)
    },

    /** Another drawing from the set, by its number. */
    showSample(index: number) {
      showDrawing(drawing(index), labelOf(index))
    },

    toggleNeuron() {
      const key = neuronKey(selected.value.layer, selected.value.neuron)
      const next = new Set(switchedOff.value)
      if (!next.delete(key)) next.add(key)
      switchedOff.value = next
    },

    /** New random weights for the neuron being followed. They are spread the same way as the first ones. */
    rollWeights() {
      const next = untrainedWeights.value.slice()
      image.value.forEach((_, pixel) => {
        let sum = 0
        for (let die = 0; die < 6; die++) sum += Math.random()
        next[weightIndex(0, pixel, FIRST_NEURON.neuron)] = (sum - 3) * 1.414 * 0.13
      })
      changedWeights.value = next
    },

    /** Changes only the weight being tested by hand. */
    nudgeWeight(amount: number) {
      const next = weights.value.slice()
      next[lab.testedWeight()]! += amount
      changedWeights.value = next
    },

    /** The weight tested by hand joins the busiest layer 2 neuron to the answer being followed. */
    testedWeight: () => weightIndex(2, lab.busiestNeuron(), selected.value.neuron),
    busiestNeuron: () => indexOfBiggest(untrainedRun.value.outputs[2]!),

    fixAll(digit: number) {
      changedWeights.value = correct(weights.value, digit, 0.03)
    },

    teach(digit: number) {
      showCheckpoint(lastCheckpoint.value)
      taughtWeights.value = correct(weights.value, digit, 0.0022)
    },
  }
  return lab
}

const labKey: InjectionKey<Lab> = Symbol('neural network lab')
export const provideLab = (lab: Lab) => provide(labKey, lab)
export const useLab = () => inject(labKey)!
