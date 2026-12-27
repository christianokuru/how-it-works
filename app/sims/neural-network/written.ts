import { shallowRef } from 'vue'
import type { WrittenLesson } from '#shared/types'
import { train } from './engine'
import type { Checkpoint } from './engine'
import { createLab } from './lab'
import { credits, partOf, parts, stops } from './stops'

/** The whole lesson in words. It walks through the same stops as a visitor, so every number comes from a real network. */
export function writeLesson(): WrittenLesson {
  const checkpoints = [...train()].filter((checkpoint): checkpoint is Checkpoint => checkpoint !== null)
  const lab = createLab(shallowRef(checkpoints))

  const written = stops.map((stop, index) => {
    lab.showStop(stop.look)
    return { part: partOf(index).title, title: stop.title, text: stop.text(lab), why: stop.why?.(lab) }
  })
  return {
    parts: parts.map(({ title }) => ({
      title,
      stops: written.filter(({ part }) => part === title).map(({ title, text, why }) => ({ title, text, why })),
    })),
    credits,
  }
}
