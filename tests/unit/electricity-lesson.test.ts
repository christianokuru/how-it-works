import { describe, expect, it } from 'vitest'
import { pushMeetsAfter } from '../../app/sims/electric-current/engine'
import { createExplorer } from '../../app/sims/electric-current/explore'
import { createLab, isPushRunning, SOCKET_SLOWER } from '../../app/sims/electric-current/lab'
import type { Lab } from '../../app/sims/electric-current/lab'
import { awayFromSwitch, BULB_AT, ENDS, loopAt, POSTS, shareAt, SWITCH_AT } from '../../app/sims/electric-current/layout'
import { parts, stops } from '../../app/sims/electric-current/stops'
import { writeLesson } from '../../app/sims/electric-current/written'

const FRAME = 1 / 60
const wait = (lab: Lab, seconds: number) => {
  for (let frame = 0; frame < seconds / FRAME; frame++) lab.tick(FRAME)
}

describe('the words', () => {
  const written = writeLesson()
  const textOf = (title: string) => written.parts.flatMap(part => part.stops).find(stop => stop.title === title)!
  const says = (title: string, ...numbers: string[]) => {
    const { text, why } = textOf(title)
    for (const number of numbers) expect(`${text} ${why!.answer}`).toContain(number)
  }

  it('has 17 stops in 4 parts, and each one answers a "Why?"', () => {
    expect(stops).toHaveLength(17)
    expect(written.parts.map(part => part.stops.length)).toEqual([4, 5, 6, 2])
    expect(parts.map(({ from }) => from)).toEqual([0, 4, 9, 15])
    expect(stops.every(stop => stop.why)).toBe(true)
  })

  it('quotes the numbers the engine works out', () => {
    says('The wire is made of atoms', 'About 4 million')
    says('What are they doing now?', '1,600 kilometres a second')
    says('How slow is it, really?', '0.022 millimetres a second', 'about 8 centimetres', 'more than 12 hours', '85 billion billion')
    says('Count the flow', '0.30 C ÷ 1 s = <b>0.30 A</b>', '6.2 billion billion', '1.9 billion billion')
    says('Why the bulb glows', 'about 1,100 times less room', 'about 2,200 °C')
    says('Push harder', 'from 0.21 A to 0.30 A, not to 0.41 A')
    says('What about the socket at home?', 'about 0.0002 millimetres')
    says('So how does electricity flow?', 'about 150 atoms')
  })

  it('keeps the answer back until the visitor has guessed', () => {
    const lab = createLab()
    const guessing = stops.find(({ title }) => title === 'Does the bulb use it up?')!
    lab.showStop(guessing.look)
    expect(guessing.text(lab)).not.toContain('Both say')
    lab.guess.value = 'less'
    expect(guessing.text(lab)).toContain('Both say')
    expect(textOf(guessing.title).text).toMatch(/What will the second say\?.+Both say/)
  })
})

describe('the torch in the lesson', () => {
  const lit = () => {
    const lab = createLab()
    lab.showStop({ view: 'torch', closed: true })
    return lab
  }

  it('goes out when the switch opens, and comes back on', () => {
    const lab = lit()
    const hot = lab.live.temperature
    lab.flipSwitch()
    wait(lab, 1)
    expect(lab.live.temperature).toBeLessThan(1000)
    expect(lab.push.value).toBe(3)
    expect(lab.flow.value.current).toBe(0)
    lab.flipSwitch()
    wait(lab, 0.3)
    expect(lab.live.temperature).toBeCloseTo(hot, -1)
  })

  it('stops for a cut, for plastic and for cells that push against each other', () => {
    const lab = lit()
    for (const gap of ['cut', 'plastic'] as const) {
      lab.gap.value = gap
      expect(lab.flow.value.current).toBe(0)
    }
    lab.gap.value = null
    lab.cells.value = [1, -1]
    expect(lab.flow.value.current).toBe(0)
    lab.cells.value = [-1, -1]
    expect(lab.flow.value.current).toBeCloseTo(-0.3, 2)
  })

  it('keeps the bulb cold until the push has run round', () => {
    const lab = lit()
    lab.replay()
    wait(lab, 2)
    expect(isPushRunning(lab.live.pushTime)).toBe(true)
    expect(lab.live.temperature).toBe(293)
    wait(lab, 1)
    expect(lab.live.pushTime).toBeGreaterThanOrEqual(pushMeetsAfter)
    expect(lab.live.temperature).toBeGreaterThan(2000)
  })

  it('counts charge for as long as it was asked to, and no longer', () => {
    const lab = createLab()
    lab.showStop({ view: 'wire', closed: true, counting: true })
    lab.count(5)
    wait(lab, 2)
    expect(lab.counted.value).toBeCloseTo(2, 1)
    wait(lab, 4)
    expect(lab.counted.value).toBe(5)
  })

  it('swings both ways on a socket, while the bulb stays nearly as hot', () => {
    const lab = lit()
    lab.plugIn(true)
    const pushes: number[] = []
    const heats: number[] = []
    for (let frame = 0; frame < SOCKET_SLOWER / 50 / FRAME; frame++) {
      lab.tick(FRAME)
      pushes.push(lab.live.push)
      heats.push(lab.live.temperature)
    }
    expect(Math.max(...pushes)).toBeCloseTo(Math.SQRT2, 1)
    expect(Math.min(...pushes)).toBeCloseTo(-Math.SQRT2, 1)
    expect(Math.max(...heats) - Math.min(...heats)).toBeLessThan(500)
    expect(Math.min(...heats)).toBeGreaterThan(2000)
  })

  it('shows no drift at real speed, but keeps darting', () => {
    const lab = createLab()
    lab.showStop({ view: 'wire', closed: true, electrons: 'moving' })
    lab.realSpeed.value = true
    const before = lab.copperCrowd.electrons[0]!.bumps
    wait(lab, 20)
    expect(Math.abs(lab.copperCrowd.shift) / 20).toBeLessThan(0.15)
    expect(lab.copperCrowd.electrons[0]!.bumps).toBeGreaterThan(before)
  })

  it('puts everything back when a stop is shown', () => {
    const lab = lit()
    lab.plugIn(true)
    lab.gap.value = 'cut'
    lab.cells.value = [1]
    lab.showStop({ view: 'torch', closed: true })
    expect([lab.socket.value, lab.gap.value, lab.cells.value]).toEqual([false, null, [1, 1]])
    expect(lab.flow.value.current).toBeCloseTo(0.3, 2)
  })

  it('explores from the circuit down to the atoms', () => {
    const lab = createLab()
    const explorer = createExplorer(lab)
    explorer.enter()
    expect([lab.exploring.value, lab.view.value]).toEqual([true, 'torch'])
    explorer.zoomed(0.4)
    expect(lab.view.value).toBe('wire')
    explorer.go(9)
    expect(lab.view.value).toBe('ride')
  })
})

describe('the loop', () => {
  it('goes from the − end past the switch, then the bulb, to the + end', () => {
    const order = [ENDS[0], POSTS[0], SWITCH_AT, POSTS[1], BULB_AT, ENDS[1]].map(([x, , z]) => shareAt([x, 0, z]))
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it('ends where it starts', () => {
    expect(loopAt(0)).toEqual(loopAt(1))
    expect(awayFromSwitch(shareAt(SWITCH_AT))).toBeCloseTo(0, 5)
    expect(awayFromSwitch(shareAt(SWITCH_AT) + 0.5)).toBeCloseTo(1, 5)
  })
})
