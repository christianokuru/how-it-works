import { computed, shallowRef } from 'vue'
import { CHECKPOINT_ROUNDS, train } from './engine'
import type { Checkpoint } from './engine'

/** Long enough to get work done, short enough that the page still feels quick. */
const SLICE = 14
const REST = 4

/** One network per visit. The home page and the lesson share it, so nobody waits twice. */
export const checkpoints = shallowRef<readonly Checkpoint[]>([])
export const trainedShare = computed(() => checkpoints.value.length / CHECKPOINT_ROUNDS.length)
export const isTrained = computed(() => trainedShare.value === 1)

const training = train()
let timer: ReturnType<typeof setTimeout> | undefined
let watchers = 0

/** Trains a little at a time, so the page never freezes. */
function work() {
  const started = performance.now()
  while (performance.now() - started < SLICE) {
    const { value, done } = training.next()
    if (value) checkpoints.value = [...checkpoints.value, value]
    if (done) return
  }
  timer = setTimeout(work, REST)
}

/** Trains for as long as somebody needs the network. Returns a function that says you no longer do. */
export function joinTraining(): () => void {
  if (++watchers === 1) timer = setTimeout(work)
  return () => {
    if (--watchers === 0) clearTimeout(timer)
  }
}
