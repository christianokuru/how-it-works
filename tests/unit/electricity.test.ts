import { describe, expect, it } from 'vitest'
import { createCrowd, NEXT_ATOM, PUSH, shareHeadingForward, WIRE_RADIUS } from '../../app/sims/electric-current/crowd'
import {
  brightnessOf, BULB, chargePassed, driftFromPush, driftSpeed, electronLife, electronsIn, FILAMENT, flowAt, glowColour,
  pushMeetsAfter, pushOf, pushReached, ROOM, shakeOf, socketPush, socketShift, steadyFlow, toCelsius, toKelvin, warm, WIRE,
} from '../../app/sims/electric-current/engine'

// The lesson's text quotes these numbers.
const twoCells = steadyFlow(pushOf([1, 1]))
const oneCell = steadyFlow(pushOf([1]))
const millimetres = (metres: number) => metres * 1000

describe('the torch', () => {
  it('has the current and temperature the lesson says', () => {
    expect(twoCells.current.toFixed(2)).toBe('0.30')
    expect(oneCell.current.toFixed(2)).toBe('0.21')
    expect(Math.round(toCelsius(twoCells.temperature) / 100)).toBe(22)
    expect(Math.round(toCelsius(oneCell.temperature) / 100)).toBe(16)
  })

  it('makes nearly all its heat in the bulb, and exactly as much as the cells give', () => {
    expect(twoCells.bulbHeat).toBeCloseTo(0.90, 2)
    expect(twoCells.wireHeat).toBeCloseTo(0.0015, 4)
    expect(twoCells.bulbHeat + twoCells.wireHeat).toBeCloseTo(3 * twoCells.current, 10)
  })

  it('has a bulb wire of a believable size, with about 1,000 times less room than the copper', () => {
    expect(FILAMENT.radius * 1e6).toBeCloseTo(17, 0)
    expect(millimetres(FILAMENT.length)).toBeCloseTo(12.6, 1)
    expect(WIRE.area / FILAMENT.area).toBeGreaterThan(1000)
    expect(WIRE.area / FILAMENT.area).toBeLessThan(1200)
  })

  it('obeys the direction and the number of cells', () => {
    expect(steadyFlow(pushOf([1, -1])).current).toBe(0)
    expect(steadyFlow(pushOf([1, -1])).temperature).toBe(ROOM)
    const turned = steadyFlow(pushOf([-1, -1]))
    expect(turned.current).toBeCloseTo(-twoCells.current, 10)
    expect(turned.temperature).toBeCloseTo(twoCells.temperature, 6)
  })

  it('heats up in about a twentieth of a second, and cools down again', () => {
    const goal = ROOM + 0.9 * (twoCells.temperature - ROOM)
    expect(warm(3, ROOM, 0.03)).toBeLessThan(goal)
    expect(warm(3, ROOM, 0.05)).toBeGreaterThan(goal)
    expect(warm(3, ROOM, 1)).toBeCloseTo(twoCells.temperature, 0)
    expect(warm(0, twoCells.temperature, 1)).toBeLessThan(1000)
  })

  it('lets more current through while the bulb is cold', () => {
    expect(flowAt(3, ROOM).current).toBeGreaterThan(10 * twoCells.current)
  })

  it('looks dimmer and redder with one cell', () => {
    expect(brightnessOf(BULB.temperature)).toBe(1)
    expect(brightnessOf(oneCell.temperature)).toBeLessThan(0.1)
    expect(brightnessOf(ROOM)).toBeLessThan(1e-20)
    const [bright, dim] = [glowColour(twoCells.temperature), glowColour(oneCell.temperature)]
    expect([bright[0], dim[0]]).toEqual([1, 1])
    expect(dim[1]).toBeLessThan(bright[1])
    expect(dim[2]).toBeLessThan(bright[2])
  })
})

describe('counting the flow', () => {
  it('keeps I = Q ÷ t for any time', () => {
    expect([1, 5, 10].map(seconds => chargePassed(twoCells.current, seconds).toFixed(2))).toEqual(['0.30', '1.50', '3.00'])
  })

  it('counts electrons', () => {
    expect(electronsIn(1) / 1e18).toBeCloseTo(6.24, 2)
    expect((electronsIn(twoCells.current) / 1e18).toFixed(1)).toBe('1.9')
  })
})

describe('the drift', () => {
  const drift = driftSpeed(twoCells.current)

  it('is as slow as the lesson says', () => {
    expect(millimetres(drift).toFixed(3)).toBe('0.022')
    expect((drift * 3600 * 100).toFixed(1)).toBe('7.9')
    expect(WIRE.length / drift / 3600).toBeCloseTo(12.6, 1)
  })

  it('is the same from the current as from the push on one electron', () => {
    for (const { current } of [twoCells, oneCell]) expect(driftFromPush(current) / driftSpeed(current)).toBeCloseTo(1, 10)
  })

  it('is billions of times slower than the darting', () => {
    expect(electronLife.speed / 1000).toBeCloseTo(1570)
    expect(electronLife.speed / drift).toBeGreaterThan(1e9)
    expect(Math.round(electronLife.atomsBetweenBumps / 10) * 10).toBe(150)
    expect(electronLife.freePerCubicMillimetre / 1e18).toBeCloseTo(85, 0)
  })
})

describe('the push, the socket and the heat', () => {
  it('runs round half the loop both ways in 2.5 billionths of a second', () => {
    expect(pushMeetsAfter * 1e9).toBeCloseTo(2.5)
    expect([-1, 0, pushMeetsAfter / 2, 1].map(pushReached)).toEqual([0, 0, 0.5, 1])
  })

  it('swings 50 times a second and gets nowhere', () => {
    expect(socketPush(0.005)).toBeCloseTo(1)
    expect(socketPush(0.015)).toBeCloseTo(-1)
    const swing = socketShift(0.30, 0.01) - socketShift(0.30, 0)
    expect(millimetres(swing).toFixed(4)).toBe('0.0002')
    expect(socketShift(0.30, 0.02)).toBeCloseTo(socketShift(0.30, 0), 15)
  })

  it('moves an electron as fast as the push says', () => {
    const tiny = 1e-7
    const speed = (socketShift(0.30, 0.005 + tiny) - socketShift(0.30, 0.005 - tiny)) / (2 * tiny)
    expect(speed / (driftSpeed(0.30) * Math.SQRT2)).toBeCloseTo(1, 4)
  })

  it('shakes atoms about twice as far at 1,000 °C, but never to their neighbour', () => {
    expect(shakeOf(ROOM)).toBeCloseTo(0.056, 3)
    expect(shakeOf(toKelvin(1000)) / shakeOf(ROOM)).toBeCloseTo(2.1, 1)
    expect(shakeOf(toKelvin(1000))).toBeLessThan(0.15)
  })
})

// ---------- the moving electrons

/** Random numbers that are the same every time. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

describe('the crowd', () => {
  const SECONDS = 40
  /** Each push gets its own crowd, watched for the same time. */
  const watchCrowd = (push: number) => {
    const crowd = createCrowd(seeded(7))
    crowd.move(SECONDS, push)
    return crowd
  }
  const still = watchCrowd(0)
  const half = watchCrowd(0.5)
  const full = watchCrowd(1)
  const backwards = watchCrowd(-1)
  const total = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0)

  it('has one free electron for each atom', () => {
    expect(full.electrons).toHaveLength(full.atoms.length)
    expect(full.atoms.length).toBeGreaterThan(200)
  })

  it('puts the atoms where copper has them, all the same distance from their neighbours', () => {
    const [first, ...others] = full.atoms.filter(({ x }) => x > 4 && x < 9)
    expect(Math.min(...others.map(({ x, y, z }) => Math.hypot(x - first!.x, y - first!.y, z - first!.z)))).toBeCloseTo(NEXT_ATOM)
  })

  it('darts but goes nowhere without a push', () => {
    expect(Math.abs(still.shift)).toBeLessThan(0.1 * full.shift)
    expect(Math.min(...still.electrons.map(({ bumps }) => bumps))).toBeGreaterThan(0)
    expect(shareHeadingForward(still)).toBeGreaterThan(0.4)
    expect(shareHeadingForward(still)).toBeLessThan(0.6)
  })

  it('drifts with a push, twice as far with twice the push, and back when it is turned', () => {
    expect(full.shift / SECONDS).toBeGreaterThan(0.8)
    expect(full.shift / half.shift).toBeGreaterThan(1.7)
    expect(full.shift / half.shift).toBeLessThan(2.3)
    expect(backwards.shift / full.shift).toBeLessThan(-0.85)
  })

  it('gives the atoms as much heat as the push does work', () => {
    const work = full.electrons.length * PUSH * full.shift
    expect(total(full.atoms.map(({ heat }) => heat)) / work).toBeCloseTo(1, 1)
    expect(total(still.atoms.map(({ heat }) => heat)) / work).toBeCloseTo(0, 6)
  })

  it('drifts as far as theory says for balls that bounce off round atoms', () => {
    const betweenBumps = SECONDS / (total(full.electrons.map(({ bumps }) => bumps)) / full.electrons.length)
    const theory = 2 / 3 * PUSH * betweenBumps
    expect(Math.abs(full.shift / SECONDS / theory - 1)).toBeLessThan(0.15)
  })

  it('never lets an electron leave the wire', () => {
    expect(Math.max(...full.electrons.map(({ y, z }) => Math.hypot(y, z)))).toBeLessThan(WIRE_RADIUS)
  })
})
