import { shallowRef } from 'vue'
import type { WrittenLesson } from '#shared/types'
import { writeParts } from '../core/written'
import { train } from './engine'
import type { Checkpoint } from './engine'
import { createLab } from './lab'
import { credits, parts, stops } from './stops'

/** The whole lesson in words, with the numbers of a network that really trained. */
export function writeLesson(): WrittenLesson {
  const checkpoints = [...train()].filter((checkpoint): checkpoint is Checkpoint => checkpoint !== null)
  const lab = createLab(shallowRef(checkpoints))
  return { parts: writeParts(lab, { stops, parts }, ({ look }) => lab.showStop(look)), credits }
}
