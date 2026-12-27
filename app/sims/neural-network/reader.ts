/** Everything the home page needs to read one drawing. No 3D, so it stays a small download. */
import { chancesOf, guessOf, runNetwork } from './engine'
import { checkpoints } from './training'

export { isTrained, joinTraining, trainedShare } from './training'

export interface Reading {
  digit: number
  /** How sure it is, from 0 to 1. */
  chance: number
  /** Share of the unseen test drawings it reads correctly, from 0 to 1. */
  score: number
}

export function readDigit(pixels: Float32Array): Reading {
  const { weights, score } = checkpoints.value.at(-1)!
  const run = runNetwork(weights, pixels)
  const digit = guessOf(run)
  return { digit, chance: chancesOf(run)[digit]!, score }
}
