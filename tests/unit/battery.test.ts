import { describe, expect, it } from 'vitest'
import { createExplorer } from '../../app/sims/battery/explore'
import { createLab } from '../../app/sims/battery/lab'
import type { Lab, Look } from '../../app/sims/battery/lab'
import { parts, stops } from '../../app/sims/battery/stops'
import { writeLesson } from '../../app/sims/battery/written'
import { CELL_CHARGE, cellResistance, copperGrown, HOURS_OF_LIGHT, pushBetween, pushWhen, THREE_CELLS_SPENT, zincLeft } from '../../app/sims/electricity/cell'
import { steadyFlow } from '../../app/sims/electricity/engine'
import { createPlates } from '../../app/sims/electricity/plates'
import type { Conditions } from '../../app/sims/electricity/plates'

describe('a zinc and copper cell', () => {
  it('pushes with the distance between its metals', () => {
    expect(pushBetween('zinc', 'copper')).toBeCloseTo(1.10, 6)
    expect(pushBetween('zinc', 'silver')).toBeCloseTo(1.56, 6)
    expect(pushBetween('copper', 'copper')).toBe(0)
    expect(pushBetween('copper', 'zinc')).toBeCloseTo(-1.10, 6)
  })

  it('has about 1 ohm inside, and less when the plates are closer', () => {
    expect(cellResistance()).toBeCloseTo(0.95, 2)
    expect(cellResistance(0.02)).toBeCloseTo(cellResistance() / 2, 6)
  })

  it('keeps its push until the copper ions are nearly gone', () => {
    expect(pushWhen(0)).toBeCloseTo(1.10, 6)
    expect(pushWhen(0.5)).toBeCloseTo(1.086, 3)
    expect(pushWhen(0.99)).toBeCloseTo(1.032, 3)
    expect(pushWhen(1)).toBe(0)
  })

  it('uses as much metal as its charge needs (Faraday)', () => {
    expect(CELL_CHARGE).toBeCloseTo(96_485, 0)
    expect(zincLeft(0) - zincLeft(1)).toBeCloseTo(32.7, 1)
    expect(copperGrown(1)).toBeCloseTo(31.8, 1)
  })

  it('lights the bulb with three cells for about 100 hours', () => {
    expect(steadyFlow(3.3, 3 * cellResistance()).current).toBeCloseTo(0.273, 3)
    expect(HOURS_OF_LIGHT).toBe(100)
    expect(THREE_CELLS_SPENT.at(-1)).toBe(1)
  })
})

describe('the plates up close', () => {
  const resting: Conditions = { dipped: { minus: true, plus: true }, wired: false, charging: false, open: true, copperLeft: 1 }
  const settled = () => {
    const plates = createPlates()
    plates.move(25, resting)
    return plates
  }
  /** Lets time pass, and averages the push. */
  const watch = (plates: ReturnType<typeof createPlates>, change: Partial<Conditions>, seconds = 60) => {
    const before = { zinc: plates.left.minus - plates.landed.minus, copper: plates.landed.plus - plates.left.plus, wire: plates.throughWire }
    let volts = 0
    for (let i = 0; i < seconds * 10; i++) {
      plates.move(0.1, { ...resting, ...change })
      volts += plates.volts
    }
    return {
      volts: volts / seconds / 10,
      zinc: plates.left.minus - plates.landed.minus - before.zinc,
      copper: plates.landed.plus - plates.left.plus - before.copper,
      wire: plates.throughWire - before.wire,
    }
  }

  it('find 1.10 V by themselves, and keep swapping atoms', () => {
    const plates = settled()
    const swaps = plates.left.minus + plates.landed.minus
    expect(watch(plates, {}, 200).volts).toBeCloseTo(1.10, 1)
    expect(plates.charge.minus).toBeLessThan(-30)
    expect(plates.charge.plus).toBeGreaterThan(8)
    expect(plates.left.minus + plates.landed.minus).toBeGreaterThan(swaps + 50)
  })

  it('use one zinc atom and one copper ion for every two electrons', () => {
    const { volts, zinc, copper, wire } = watch(settled(), { wired: true })
    expect(wire).toBeGreaterThan(60)
    expect(Math.abs(zinc - wire / 2)).toBeLessThan(8)
    expect(Math.abs(copper - wire / 2)).toBeLessThan(8)
    expect(volts).toBeLessThan(1.05)
  })

  it('stop when ions can’t cross the wall', () => {
    const plates = settled()
    watch(plates, { wired: true, open: false }, 30)
    expect(watch(plates, { wired: true, open: false }, 30).wire).toBeLessThan(15)
  })

  it('run backwards on a charger, which has to push harder than the cell', () => {
    const { volts, zinc, copper, wire } = watch(settled(), { wired: true, charging: true })
    expect([wire, zinc, copper].every(count => count < -15)).toBe(true)
    expect(volts).toBeGreaterThan(1.15)
  })

  it('never lets the picture fill up with ions', () => {
    const plates = settled()
    watch(plates, { wired: true }, 200)
    expect(plates.ions.length).toBeLessThan(90)
  })
})

const wait = (lab: Lab, seconds: number) => {
  for (let frame = 0; frame < seconds * 60; frame++) lab.tick(1 / 60)
}
const show = (look: Look) => {
  const lab = createLab()
  lab.showStop(look)
  return lab
}

describe('the lab', () => {
  it('shares the push between the cells and the rest: E = V + Ir', () => {
    const lab = show({ view: 'torch', cells: 3 })
    expect(lab.pushLeft.value).toBeCloseTo(3.3, 6)
    lab.closed.value = true
    expect(lab.pushLeft.value + lab.flow.value.current * lab.inside.value).toBeCloseTo(3.3, 6)
    expect(lab.pushLeft.value).toBeCloseTo(2.52, 2)
    lab.load.value = 'wire'
    expect(lab.pushLeft.value).toBeCloseTo(0, 6)
    expect(lab.flow.value.current).toBeCloseTo(1.155, 3)
  })

  it('goes out when the cells are flat', () => {
    const lab = show({ view: 'torch', cells: 3, closed: true })
    lab.burn(HOURS_OF_LIGHT - 5)
    expect(lab.flow.value.current).toBeGreaterThan(0.25)
    lab.burn(HOURS_OF_LIGHT)
    wait(lab, 2)
    expect(lab.flow.value.current).toBe(0)
    expect(lab.temperature.value).toBeLessThan(700)
  })

  it('does nothing until a plate is in the liquid', () => {
    const lab = show({ view: 'liquid', only: 'minus' })
    wait(lab, 5)
    expect(lab.extra.value).toBe(0)
    lab.dip('minus')
    wait(lab, 25)
    expect(lab.extra.value).toBeGreaterThan(28)
    lab.showStop({ view: 'torch' })
    expect(lab.plates.charge.minus).not.toBe(0)
    lab.showStop({ view: 'liquid', only: 'minus' })
    expect(lab.extra.value === 0).toBe(true)
  })

  it('explores from the circuit down to the ions', () => {
    const lab = createLab()
    const explorer = createExplorer(lab)
    explorer.enter()
    expect([lab.view.value, lab.count.value, lab.wired.value]).toEqual(['torch', 3, true])
    explorer.go(2)
    expect(lab.view.value).toBe('liquid')
    lab.flipSwitch()
    expect([lab.closed.value, lab.wired.value]).toEqual([false, false])
  })
})

describe('the words', () => {
  const written = writeLesson()
  const says = (title: string, ...words: string[]) => {
    const { text, why } = written.parts.flatMap(part => part.stops).find(stop => stop.title === title)!
    for (const word of words) expect(`${text} ${why!.answer}`).toContain(word)
  }

  it('has 15 stops in 4 parts, and each one answers a "Why?"', () => {
    expect(stops).toHaveLength(15)
    expect(written.parts.map(part => part.stops.length)).toEqual([6, 2, 3, 4])
    expect(parts.map(({ from }) => from)).toEqual([0, 6, 8, 11])
    expect(stops.every(stop => stop.why)).toBe(true)
  })

  it('quotes the numbers the engine works out', () => {
    says('Crowded here, empty there', '1.10 V', '1.10 joules', '6.2 billion billion')
    says('The battery slows its own current', '0.95 Ω')
  })

  it('keeps the answers back until the visitor has guessed', () => {
    for (const [title, answer] of [['Does it ever stop?', 'as many ions come back as leave'], ['The loop goes through the liquid', 'The current dies out']] as const) {
      const stop = stops.find(one => one.title === title)!
      const lab = show(stop.look)
      expect(stop.text(lab)).not.toContain(answer)
      lab.guess.value = 'anything'
      expect(stop.text(lab)).toContain(answer)
      says(title, answer)
    }
  })
})
