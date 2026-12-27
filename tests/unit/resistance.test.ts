import { describe, expect, it } from 'vitest'
import { createCrowd } from '../../app/sims/electricity/crowd'
import { resistanceOf, resistivityOf, steadyFlow, toCelsius, toKelvin } from '../../app/sims/electricity/engine'
import { createExplorer } from '../../app/sims/electricity/explore'
import { ohms } from '../../app/sims/electricity/units'
import { CABLE, HEATER } from '../../app/sims/resistance/heater'
import { AREAS, createLab, NICHROME_METRE, TESTED } from '../../app/sims/resistance/lab'
import type { Lab, Look } from '../../app/sims/resistance/lab'
import { parts, stops } from '../../app/sims/resistance/stops'
import { writeLesson } from '../../app/sims/resistance/written'

const show = (look: Look) => {
  const lab = createLab()
  lab.showStop(look)
  return lab
}

describe('resistance', () => {
  const wire = { metal: 'nichrome', length: 1, area: AREAS.middle } as const

  it('follows R = ρL ÷ A', () => {
    expect(resistanceOf(wire)).toBeCloseTo(10, 6)
    expect(resistanceOf({ ...wire, length: 2 })).toBeCloseTo(20, 6)
    expect(resistanceOf({ ...wire, area: AREAS.thick })).toBeCloseTo(5, 6)
    expect(resistanceOf({ ...wire, metal: 'copper' })).toBeCloseTo(0.153, 3)
  })

  it('grows with heat in copper, and hardly in nichrome', () => {
    const growth = (metal: 'copper' | 'nichrome') => resistivityOf(metal, toKelvin(1000)) / resistivityOf(metal)
    expect(growth('copper')).toBeCloseTo(4.8, 1)
    expect(growth('nichrome')).toBeCloseTo(1.17, 2)
  })

  it('dims the bulb more, the more the metal resists', () => {
    const currents = TESTED.map(metal => steadyFlow(3, resistanceOf({ ...wire, metal })).current)
    expect(currents).toEqual([...currents].sort((a, b) => b - a))
    expect(currents[0]).toBeCloseTo(0.298, 3)
    expect(currents.at(-1)).toBeCloseTo(0.182, 3)
  })

  it('bends the bulb’s line, which meets the nichrome’s at 3 V', () => {
    const at = (volts: number) => steadyFlow(volts, 0).current
    expect(at(3)).toBeCloseTo(3 / NICHROME_METRE, 3)
    const gains = [0.5, 1, 1.5, 2, 2.5].map(volts => at(volts + 0.5) - at(volts))
    expect(gains).toEqual([...gains].sort((a, b) => b - a))
  })

  it('heats the heater’s wire and not its cable', () => {
    expect(HEATER.current).toBeCloseTo(4.35, 2)
    expect(HEATER.current ** 2 * HEATER.resistance).toBeCloseTo(1000, 6)
    expect(HEATER.length).toBeCloseTo(8.4, 1)
    expect(toCelsius(HEATER.temperature)).toBeCloseTo(862, 0)
    expect(CABLE.watts).toBeCloseTo(1.7, 1)
  })
})

describe('the crowd in a wire that resists', () => {
  const PUSH = 0.22
  const measure = (block: number, radius = 2.75) => {
    const crowd = createCrowd(Math.random, radius)
    crowd.block(block)
    crowd.move(10, PUSH)
    const [shift, bumps] = [crowd.shift, crowd.bumps]
    crowd.move(80, PUSH)
    return { drift: (crowd.shift - shift) / 80, bumps: (crowd.bumps - bumps) / 80 / crowd.electrons.length }
  }

  it('bumps more and drifts about 8 times slower in nichrome than in copper', () => {
    const [copper, nichrome] = [measure(0.15), measure(1)]
    expect(nichrome.bumps / copper.bumps).toBeGreaterThan(4)
    expect(copper.drift / nichrome.drift).toBeGreaterThan(6)
    expect(copper.drift / nichrome.drift).toBeLessThan(11)
  })
})

const wait = (lab: Lab, seconds: number) => {
  for (let frame = 0; frame < seconds * 60; frame++) lab.tick(1 / 60)
}

describe('the lab', () => {
  it('always finds the same resistance, however hard it pushes', () => {
    const lab = show({ view: 'torch', metal: 'nichrome', meter: true, push: 1.5, supply: true, between: 1 })
    expect(lab.flow.value.current).toBeCloseTo(0.15, 6)
    for (const volts of [0.5, 3, 4.5]) {
      lab.pushWith(volts)
      expect(volts / lab.flow.value.current).toBeCloseTo(10, 6)
    }
    lab.pushWith(1)
    expect(lab.furthest.value).toBe(4.5)
  })

  it('has about twice the electrons in twice the area, and the same drift', () => {
    const lab = show({ view: 'wire', metal: 'nichrome', meter: true, push: 1.5, compareWidths: true })
    const before = lab.crowd.value.electrons.length
    lab.cutTo('thick')
    const share = lab.crowd.value.electrons.length / before
    expect(share).toBeGreaterThan(1.8)
    expect(share).toBeLessThan(2.1)
    expect(ohms(lab.resistance.value)).toBe('5.00 Ω')
    wait(lab, 20)
    const thick = lab.drift.value
    lab.cutTo('middle')
    wait(lab, 20)
    expect(thick / lab.drift.value).toBeGreaterThan(0.6)
    expect(thick / lab.drift.value).toBeLessThan(1.6)
  })

  it('counts more bumps soon after the copper is heated', () => {
    const lab = show({ view: 'wire', metal: 'copper' })
    wait(lab, 10)
    const cool = lab.bumps.value
    lab.heatTo(toKelvin(1000))
    wait(lab, 6)
    expect(lab.bumps.value / cool).toBeGreaterThan(2)
  })

  it('can build 20 ohms in two ways', () => {
    const lab = show({ view: 'torch', metal: 'nichrome', meter: true, push: 1.5, between: 0.5 })
    lab.length.value = 2
    expect(lab.resistance.value).toBeCloseTo(20, 6)
    lab.length.value = 1
    lab.cutTo('thin')
    expect(lab.resistance.value).toBeCloseTo(20, 6)
  })

  it('explores from the circuit down to the atoms, and puts everything back', () => {
    const lab = createLab()
    const explorer = createExplorer(lab.view, lab.explore)
    explorer.enter()
    lab.heat.value = 600
    explorer.go(2)
    expect([lab.exploring.value, lab.view.value]).toEqual([true, 'ride'])
    lab.showStop(stops[0]!.look)
    expect([lab.exploring.value, lab.view.value, lab.heat.value]).toEqual([false, 'torch', 293])
  })
})

describe('the words', () => {
  const written = writeLesson()
  const says = (title: string, ...numbers: string[]) => {
    const { text, why } = written.parts.flatMap(part => part.stops).find(stop => stop.title === title)!
    for (const number of numbers) expect(`${text} ${why!.answer}`).toContain(number)
  }

  it('has 13 stops in 3 parts, and each one answers a "Why?"', () => {
    expect(stops).toHaveLength(13)
    expect(written.parts.map(part => part.stops.length)).toEqual([5, 5, 3])
    expect(parts.map(({ from }) => from)).toEqual([0, 5, 10])
    expect(stops.every(stop => stop.why)).toBe(true)
  })

  it('quotes the numbers the engine works out', () => {
    says('Copper has neat rows', 'about 150 atoms')
    says('Now inside nichrome', 'about 65 times more')
    says('Put a number on it', '1.5 V ÷ 0.15 A = <b>10 Ω</b>', 'only about 0.02 Ω')
    says('A heater and its cable', '4.3 A', '53 Ω', '1,000 joules', 'only about 2')
  })

  it('keeps the answers back until the visitor has guessed', () => {
    for (const [title, answer] of [['Now inside nichrome', 'Much more'], ['Put a number on it', '10 Ω'], ['A heater and its cable', 'The heater’s wire.']] as const) {
      const stop = stops.find(one => one.title === title)!
      const lab = show(stop.look)
      expect(stop.text(lab)).not.toContain(answer)
      lab.guess.value = 'anything'
      expect(stop.text(lab)).toContain(answer)
      says(title, answer)
    }
  })
})
