import { describe, expect, it } from 'vitest'
import { compassAt, LAGOS } from '../../app/sims/magnet/earth'
import { createExplorer } from '../../app/sims/magnet/explore'
import { cutInto, fieldAt, followLine, forceBetween, isInside, MAGNET, MU0 } from '../../app/sims/magnet/field'
import type { Vector } from '../../app/sims/magnet/field'
import { createLab } from '../../app/sims/magnet/lab'
import type { Lab, Look } from '../../app/sims/magnet/lab'
import { inFront, ironNailAt, massOf, NAIL, pullOn } from '../../app/sims/magnet/nail'
import { createNeedles, shakingAt } from '../../app/sims/magnet/needles'
import { parts, stops } from '../../app/sims/magnet/stops'
import { createTable, frictionOn, movesAt, SLOWER, START_GAP } from '../../app/sims/magnet/table'
import { newtons } from '../../app/sims/magnet/units'
import { writeLesson } from '../../app/sims/magnet/written'

const middle = cutInto(1, 0)

describe('the field of a bar magnet', () => {
  it('is 32 mT, 1 cm in front of it', () => {
    expect(inFront(0.01) * 1000).toBeCloseTo(32, 0)
  })

  it('agrees with a sum over many small charges, also off the axis', () => {
    const [x, y, z] = [0.034, 0.011, -0.007]
    const sum = [0, 0, 0]
    const pieces = 60
    for (const [end, sign] of [[0.025, 1], [-0.025, -1]] as const) {
      for (let i = 0; i < pieces; i++) {
        for (let j = 0; j < pieces; j++) {
          const from = [end, ((i + 0.5) / pieces - 0.5) * MAGNET.side, ((j + 0.5) / pieces - 0.5) * MAGNET.side]
          const away = [x - from[0]!, y - from[1]!, z - from[2]!]
          const charge = sign * MAGNET.remanence * (MAGNET.side / pieces) ** 2
          for (let k = 0; k < 3; k++) sum[k]! += charge * away[k]! / (4 * Math.PI * Math.hypot(...away) ** 3)
        }
      }
    }
    fieldAt(middle, [x, y, z]).forEach((part, k) => expect(part / sum[k]!).toBeCloseTo(1, 2))
  })

  it('looks like that of one tiny magnet from far away', () => {
    const moment = MAGNET.remanence / MU0 * MAGNET.side ** 2 * MAGNET.length
    expect(fieldAt(middle, [0.6, 0, 0])[0] / (MU0 * moment / (2 * Math.PI * 0.6 ** 3))).toBeCloseTo(1, 1)
  })

  it('goes out of the north pole and round to the south pole', () => {
    const line = followLine(middle, [0.0253, 0, 0.0055])
    expect(isInside(middle, line.at(-1)!)).toBe(true)
    expect(line.at(-1)![0]).toBeLessThan(0)
  })

  it('gives every piece of a cut magnet both poles', () => {
    for (const { from, to } of cutInto(4, 0.014)) {
      const pieces = cutInto(4, 0.014)
      const [left, right]: [Vector, Vector] = [[from - 0.001, 0, 0], [to + 0.001, 0, 0]]
      expect(fieldAt(pieces, left)[0]).toBeGreaterThan(0)
      expect(fieldAt(pieces, right)[0]).toBeGreaterThan(0)
    }
  })

  it('pulls or pushes a second magnet equally hard', () => {
    expect(forceBetween(0.01, false)).toBeCloseTo(1.16, 2)
    expect(forceBetween(0.01, true)).toBeCloseTo(-1.16, 2)
  })
})

describe('a nail next to it', () => {
  it('is pulled harder up close', () => {
    expect(pullOn('iron', 0.01)).toBeCloseTo(0.0615, 3)
    expect(pullOn('iron', 0.02)).toBeCloseTo(0.0074, 4)
  })

  it('is pulled at the near end and pushed less at the far end', () => {
    for (const gap of [0.001, 0.01, 0.04]) {
      const { pull, push } = ironNailAt(gap)
      expect(push).toBeGreaterThan(0)
      expect(pull).toBeGreaterThan(push * 2)
    }
  })

  it('can’t be more than fully lined up', () => {
    expect(ironNailAt(0).linedUp).toBeLessThan(1)
    expect(ironNailAt(0.01).linedUp).toBeCloseTo(0.156, 2)
  })

  it('hardly feels anything when it is copper or aluminium', () => {
    expect(pullOn('copper', 0.01)).toBeLessThan(0)
    expect(pullOn('aluminium', 0.01)).toBeGreaterThan(0)
    expect(pullOn('iron', 0.01) / pullOn('aluminium', 0.01)).toBeGreaterThan(500_000)
  })
})

describe('the table', () => {
  const nail = { kind: 'nail', metal: 'iron' } as const
  const wait = (table: ReturnType<typeof createTable>, body: Parameters<typeof movesAt>[0], seconds = 3) => {
    for (let frame = 0; frame < seconds * 60; frame++) table.move(1 / 60, body, false)
  }

  it('lets the nail jump at about 2 cm, and not before', () => {
    const jumps = movesAt(nail)
    expect(jumps).toBeGreaterThan(20)
    expect(jumps).toBeLessThan(23)
    const table = createTable()
    table.slideTo(START_GAP - jumps - 1)
    wait(table, nail)
    expect(table.thing).toBe(0)
    table.slideTo(START_GAP - jumps + 1)
    wait(table, nail, 6)
    expect(table.gap).toBeLessThan(0.5)
  })

  it('moves the nail the way its forces say', () => {
    const table = createTable()
    table.reset(30)
    table.move(0.02, nail, false)
    const seconds = 0.02 / SLOWER
    const speedUp = (pullOn('iron', 0.015) - frictionOn(nail)) / massOf('iron')
    expect(-table.thing / 1000).toBeCloseTo(speedUp * seconds ** 2 / 2, 5)
  })

  it('takes a nail along once it sticks, but never copper', () => {
    const table = createTable()
    table.slideTo(40)
    wait(table, nail)
    table.slideTo(0)
    wait(table, nail)
    expect(table.thing).toBeLessThan(-START_GAP + 1)
    table.reset()
    table.slideTo(40)
    wait(table, { kind: 'nail', metal: 'copper' })
    expect(table.thing).toBe(0)
  })

  it('pushes a like pole away until friction stops it', () => {
    const table = createTable()
    const other = { kind: 'magnet', same: true } as const
    table.slideTo(30)
    wait(table, other, 8)
    expect(table.thing).toBeGreaterThan(10)
    expect(table.gap).toBeGreaterThan(movesAt(other) - 1)
  })
})

describe('needles that hold on to each other', () => {
  const linedUpAt = (celsius: number) => {
    const needles = createNeedles({ size: [8, 5, 4], endless: true })
    needles.move(30, 0, shakingAt(celsius))
    let sum = 0
    for (let i = 0; i < 100; i++) {
      needles.move(0.5, 0, shakingAt(celsius))
      sum += Math.hypot(...needles.total)
    }
    return sum / 100
  }

  it('let go near 770 °C', () => {
    expect(linedUpAt(20)).toBeGreaterThan(0.97)
    expect(linedUpAt(500)).toBeGreaterThan(0.7)
    expect(linedUpAt(900)).toBeLessThan(0.25)
  })

  it('turn one that points the wrong way back', () => {
    const needles = createNeedles({ size: [8, 5, 4], endless: true })
    needles.flip(70)
    expect(needles.at[210]).toBe(-1)
    needles.move(10, 0, shakingAt(20))
    expect(needles.at[210]).toBeGreaterThan(0.9)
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
/** Domains form by chance, so one nail proves little. */
const average = (tries: number, measure: () => number) => Array.from({ length: tries }, measure).reduce((sum, value) => sum + value, 0) / tries

describe('the lab', () => {
  it('has a nail whose domains cancel out', () => {
    expect(average(6, () => {
      const lab = show({ view: 'patches' })
      wait(lab, 2)
      return Math.abs(lab.linedUp.value)
    })).toBeLessThan(0.15)
  })

  it('lines them up near a magnet, and turns them over with it', () => {
    const lab = show({ view: 'patches', moved: 43 })
    lab.magnetHere.value = true
    wait(lab, 20)
    expect(lab.linedUp.value).toBeGreaterThan(0.2)
    lab.turnRound()
    wait(lab, 25)
    expect(lab.linedUp.value).toBeLessThan(-0.2)
  })

  it('lets iron forget and steel remember', () => {
    const rest = (kind: 'iron' | 'steel') => average(4, () => {
      const lab = show({ view: 'patches' })
      lab.useNail(kind)
      lab.stroke()
      wait(lab, 14)
      return lab.linedUp.value
    })
    expect(rest('iron')).toBeLessThan(0.35)
    expect(rest('steel')).toBeGreaterThan(0.8)
  })

  it('explores from the table down to the atoms', () => {
    const lab = createLab()
    const explorer = createExplorer(lab)
    explorer.enter()
    expect([lab.view.value, lab.magnetHere.value]).toEqual(['table', true])
    lab.use('magnet')
    expect(lab.body.value).toEqual({ kind: 'magnet', same: false })
    explorer.go(2)
    expect(lab.view.value).toBe('atoms')
  })
})

describe('the Earth', () => {
  it('is about 31 µT in Lagos, and twice as strong at the poles as at the equator', () => {
    expect(compassAt(LAGOS.latitude).strength * 1e6).toBeCloseTo(30.7, 0)
    expect(compassAt(90).strength / compassAt(0).strength).toBeCloseTo(2, 1)
  })

  it('pulls the red end down in the north and up in the south', () => {
    expect(compassAt(90).dip).toBeGreaterThan(80)
    expect(compassAt(-90).dip).toBeLessThan(-80)
  })
})

describe('the words', () => {
  const written = writeLesson()
  const says = (title: string, ...words: string[]) => {
    const { text, why } = written.parts.flatMap(part => part.stops).find(stop => stop.title === title)!
    for (const word of words) expect(`${text} ${why!.answer}`).toContain(word)
  }

  it('has 14 stops in 4 parts, and each one answers a "Why?"', () => {
    expect(stops).toHaveLength(14)
    expect(written.parts.map(part => part.stops.length)).toEqual([5, 5, 2, 2])
    expect(parts.map(({ from }) => from)).toEqual([0, 5, 10, 12])
    expect(stops.every(stop => stop.why)).toBe(true)
  })

  it('quotes the numbers the engine works out', () => {
    says('A pull through empty air', 'at about 2.1 cm', '10 times slower')
    says('Does it pull every metal?', '0.06 N', '1 million times')
    says('A big pull and a small push', '8 times')
    says('Heat makes it let go', '770 °C')
    says('You live on a magnet', '31 µT', 'about 20 cm away')
  })

  it('keeps the answers back until the visitor has guessed', () => {
    for (const [title, answer] of [['Does it pull every metal?', 'one jumps'], ['Cut it in half', 'Two whole magnets!'], ['What if we turn the magnet round?', 'It’s still pulled']] as const) {
      const stop = stops.find(one => one.title === title)!
      const lab = show(stop.look)
      expect(stop.text(lab)).not.toContain(answer)
      lab.guess.value = 'anything'
      expect(stop.text(lab)).toContain(answer)
      says(title, answer)
    }
  })

  it('writes small forces out in full', () => {
    expect(newtons(0.0617)).toBe('0.062 N')
    expect(newtons(-2.8e-8)).toBe('0.000000028 N')
    expect(newtons(NAIL.length * 0)).toBe('0.000 N')
  })
})
