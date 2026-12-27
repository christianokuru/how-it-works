import type { WrittenLesson } from '#shared/types'
import { writeParts } from '../core/written'
import { createLab, WRITTEN } from './lab'
import { credits, parts, stops } from './stops'

/** The whole lesson in words, with the numbers of the real circuit. */
export function writeLesson(): WrittenLesson {
  const lab = createLab()
  return {
    parts: writeParts(lab, { stops, parts }, ({ look }) => {
      lab.showStop(look)
      // Nobody can guess on paper, so the answer follows the question.
      lab.guess.value = WRITTEN
    }),
    credits,
  }
}
