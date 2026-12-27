import { PerspectiveCamera } from 'three'
import { describe, expect, it } from 'vitest'
import { depthAfterZoom } from '../../app/sims/core/depths'
import { createTour, partAt } from '../../app/sims/core/tour'
import type { BaseStop } from '../../app/sims/core/tour'
import { createView } from '../../app/sims/core/view'
import { writeParts } from '../../app/sims/core/written'

/** A tiny lesson that has nothing to do with any real one. */
interface Lab { volts: number }
interface Stop extends BaseStop<Lab> { volts: number }

const route = {
  stops: [
    { title: 'One', volts: 1, text: ({ volts }) => `${volts} V` },
    { title: 'Two', volts: 2, text: ({ volts }) => `${volts} V`, tip: 'Tap it', why: ({ volts }) => ({ question: 'Why?', answer: `Because of ${volts} V` }) },
    { title: 'Three', volts: 3, text: ({ volts }) => `${volts} V` },
  ] satisfies Stop[] as Stop[],
  parts: [{ from: 0, title: 'Start' }, { from: 2, title: 'End' }],
}

function start() {
  const lab: Lab = { volts: 0 }
  const seen: string[] = []
  const tour = createTour(lab, route, {
    show: (stop) => {
      lab.volts = stop.volts
      seen.push(stop.title)
    },
    pause: () => seen.push('pause'),
  })
  return { tour, seen }
}

describe('a tour', () => {
  it('shows the stop a visitor goes to, and never leaves the lesson', () => {
    const { tour, seen } = start()
    tour.visit(-4)
    expect([tour.index.value, tour.part.value, tour.isLast.value]).toEqual([0, 'Start', false])
    tour.visit(99)
    expect([tour.index.value, tour.part.value, tour.isLast.value]).toEqual([2, 'End', true])
    expect(seen).toEqual(['One', 'Three'])
  })

  it('swaps the words for the "Why?", and swaps them back at the next stop', () => {
    const { tour, seen } = start()
    tour.visit(1)
    expect(tour.words.value).toEqual({ title: 'Two', text: '2 V' })
    tour.toggleWhy()
    expect(tour.words.value).toEqual({ title: 'Why?', text: 'Because of 2 V' })
    expect(seen.at(-1)).toBe('pause')
    tour.visit(2)
    expect([tour.asking.value, tour.words.value.title]).toEqual([false, 'Three'])
  })

  it('hints at what can be tapped until it is tapped', () => {
    const { tour } = start()
    tour.visit(0)
    expect(tour.hinting.value).toBe(false)
    tour.visit(1)
    expect(tour.hinting.value).toBe(true)
    tour.tapped()
    expect(tour.hinting.value).toBe(false)
  })
})

describe('the written version', () => {
  it('puts every stop in its part, with the numbers of that stop', () => {
    const lab: Lab = { volts: 0 }
    const parts = writeParts(lab, route, stop => lab.volts = stop.volts)
    expect(parts.map(({ title, stops }) => [title, ...stops.map(({ text }) => text)])).toEqual([['Start', '1 V', '2 V'], ['End', '3 V']])
    expect(parts[0]!.stops[1]!.why?.answer).toBe('Because of 2 V')
    expect(partAt(route, 1).title).toBe('Start')
  })
})

describe('zooming', () => {
  it('goes one level in or out, and stops at both ends', () => {
    expect([depthAfterZoom(0.5, 0, 3), depthAfterZoom(1, 1, 3), depthAfterZoom(1.7, 1, 3)]).toEqual([1, 1, 0])
    expect([depthAfterZoom(0.5, 2, 3), depthAfterZoom(1.7, 0, 3)]).toEqual([2, 0])
  })
})

describe('the view', () => {
  const camera = new PerspectiveCamera(32, 2)
  camera.position.z = 10
  camera.updateMatrixWorld()
  const view = createView({ camera, size: { width: 400, height: 200 } })

  it('knows where a point is on the screen', () => {
    const { x, y } = view.project([0, 0, 0])
    expect([Math.round(x), Math.round(y)]).toEqual([200, 100])
  })

  it('finds the nearest place to a tap, but only if it is close', () => {
    const places = [[0, 0, 0], [0.4, 0, 0]] as const
    expect(view.nearestTo(202, 100)(places)).toBe(0)
    expect(view.nearestTo(216, 100)(places)).toBe(1)
    expect(view.nearestTo(20, 20)(places)).toBeNull()
  })

  it('stands far enough away to fit something tall or wide', () => {
    camera.position.z = view.fit(4, 1)
    camera.updateMatrixWorld()
    expect(view.project([0, 2, 0]).y).toBeCloseTo(0)
    camera.position.z = view.fit(1, 12)
    camera.updateMatrixWorld()
    expect(view.project([6, 0, 0]).x).toBeCloseTo(400)
  })
})
