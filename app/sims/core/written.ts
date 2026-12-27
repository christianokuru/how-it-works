import type { WrittenLesson } from '#shared/types'
import { partAt } from './tour'
import type { BaseStop, Route } from './tour'

/** Walks through the same stops as a visitor and writes them out, so every number comes from the lesson's real maths. */
export function writeParts<Lab, Stop extends BaseStop<Lab>>(lab: Lab, route: Route<Stop>, show: (stop: Stop) => void): WrittenLesson['parts'] {
  const parts = route.parts.map(({ title }): WrittenLesson['parts'][number] => ({ title, stops: [] }))
  route.stops.forEach((stop, index) => {
    show(stop)
    parts[route.parts.indexOf(partAt(route, index))]!.stops.push({ title: stop.title, text: stop.text(lab), why: stop.why?.(lab) })
  })
  return parts
}
