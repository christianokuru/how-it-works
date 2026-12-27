import { train } from './engine'
import type { Checkpoint } from './engine'

/** Long enough to get work done, short enough that the page still feels quick. */
const SLICE = 14
const REST = 4

/** Trains a new network a little at a time, so the page never freezes. Returns a function that stops it. */
export function trainInSlices(onCheckpoint: (checkpoint: Checkpoint) => void, onDone: () => void): () => void {
  const training = train()
  let timer: ReturnType<typeof setTimeout>
  const work = () => {
    const started = performance.now()
    while (performance.now() - started < SLICE) {
      const { value, done } = training.next()
      if (value) onCheckpoint(value)
      if (done) return onDone()
    }
    timer = setTimeout(work, REST)
  }
  timer = setTimeout(work)
  return () => clearTimeout(timer)
}
