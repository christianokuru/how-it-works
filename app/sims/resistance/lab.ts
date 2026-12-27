import { computed, inject, provide, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import { createCrowd, nearestToMiddle, NEXT_ATOM, WIRE_RADIUS } from '../electricity/crowd'
import type { Crowd } from '../electricity/crowd'
import { BULB, resistanceOf, resistivityOf, ROOM, steadyFlow, warm } from '../electricity/engine'
import type { Cell, Flow } from '../electricity/engine'
import type { Metal } from '../electricity/metals'
import { plainPicture } from '../electricity/picture'
import type { Live, Picture, View } from '../electricity/picture'
import { CABLE, HEATER } from './heater'

/** Areas of the wires we test, in square metres. The middle one gives nichrome 10 ohms for each metre. */
export const AREAS = { thin: 0.055e-6, middle: 0.11e-6, thick: 0.22e-6 } as const
export type Area = keyof typeof AREAS
/** Ohms of the metre of nichrome that the lesson measures. */
export const NICHROME_METRE = resistanceOf({ metal: 'nichrome', length: 1, area: AREAS.middle })
/** The metals to choose from. */
export const TESTED = ['copper', 'aluminium', 'iron', 'nichrome'] as const satisfies readonly Metal[]
export type Tested = typeof TESTED[number]

/** What a stop starts with. */
export interface Look {
  view: View
  /** The wire that is tested. Without one, the front is plain copper. */
  metal?: Tested
  /** Volts. The torch's two cells unless a stop says otherwise. */
  push?: number
  /** A power supply pushes, so the push can be changed. */
  supply?: boolean
  /** An ammeter takes the place of the bulb. */
  meter?: boolean
  /** Metres between the clips. Without it, the wire is 1 metre and has no ruler. */
  between?: number
  /** Draw the wire as thick as it is next to the others, and not as big as fits. */
  compareWidths?: boolean
  /** Show the heater's cable and its hot wire. */
  heater?: boolean
}

/**
 * How much copper's atoms are in the way at 20 °C, in the picture. The other metals follow from their resistivity,
 * but nothing can block more than every atom. So nichrome looks about 8 times worse than copper, and really it's 65 times.
 */
const COPPER_BLOCKS = 0.15
const blocksOf = (metal: Metal, heat: number) => Math.min(1, COPPER_BLOCKS * resistivityOf(metal, heat) / resistivityOf('copper'))

/** The push inside the wire when we compare wires under the same push. */
const SAME_PUSH = 0.22
/** Thicknesses are compared with a stronger push, so chance matters less in the drift. */
const WIDTHS_PUSH = 0.6
/** Amperes for each square metre that make the drawn crowd drift about 1 unit a second. */
const CROWDED = BULB.amperes / AREAS.middle
/** The heater's big current is shown this many times smaller, so its electrons stay easy to watch. */
const HEATER_SLOWER = 7
/** Units of the picture that the torch's electrons move each second, for each ampere. Far faster than real. */
const TORCH_DRIFT = 40
/** How thick each wire is drawn, when we compare them. Rows of atoms only fit in whole steps, and these sizes hold nearly the right number. */
const RADII: Record<Area, number> = { thin: 1.648, middle: 2.33, thick: 3.295 }
/** Seconds between two readings, and how many readings are averaged. */
const READ_EVERY = 0.2
const AVERAGE_OF = 50
/** Seconds to watch the crowd before trusting a reading. */
const TRUST_AFTER = 1.5
/** Text shows both halves of a guessing stop at once when the lesson is written out. */
export const WRITTEN = 'written'

interface Reading { time: number, bumps: number, shift: number }

export type Lab = ReturnType<typeof createLab>

/** Everything that can change while a visitor tests wires. The scene and the panels only read from it. */
export function createLab() {
  const exploring = ref(false)
  const view = ref<View>('torch')
  const look = shallowRef<Look>({ view: 'torch' })

  // ---------- the wire
  const metal = ref<Tested>('copper')
  const area = ref<Area>('middle')
  const length = ref(1)
  /** Kelvin. */
  const heat = ref(ROOM)
  const resistance = computed(() => look.value.metal
    ? resistanceOf({ metal: metal.value, length: length.value, area: AREAS[area.value], temperature: heat.value })
    : 0)

  // ---------- the circuit
  const push = ref<number>(BULB.volts)
  /** The strongest push tried so far, so a graph can show where the visitor has been. */
  const furthest = ref(0)
  const flow = computed<Flow>(() => {
    if (!look.value.meter) return steadyFlow(push.value, resistance.value)
    const current = push.value / resistance.value
    return { current, temperature: ROOM, bulbHeat: 0, wireHeat: current * push.value }
  })
  const cells = computed<readonly Cell[]>(() => push.value === BULB.volts ? [1, 1] : [1])

  // ---------- inside the wire
  const crowds: Record<Area, Crowd> = {
    thin: createCrowd(Math.random, RADII.thin), middle: createCrowd(Math.random, RADII.middle), thick: createCrowd(Math.random, RADII.thick),
  }
  /** A wire that fills the picture, for when its thickness doesn't matter. */
  const plainCrowd = createCrowd()
  /** Inside the heater: its hot wire, and not the cable. */
  const inHeater = ref(false)
  const comparing = computed(() => look.value.compareWidths === true || exploring.value)
  const crowd = computed(() => {
    if (inHeater.value) return crowds.middle
    return comparing.value ? crowds[area.value] : plainCrowd
  })
  const chosen = shallowRef<{ crowd: Crowd, electron: number } | null>(null)
  const followed = computed(() => chosen.value?.crowd === crowd.value ? chosen.value.electron : nearestToMiddle(crowd.value))
  const isInside = computed(() => view.value !== 'torch')

  /** What the inside of the wire is made of and how hot it is. */
  const seen = computed(() => {
    if (!look.value.heater) return { metal: metal.value, heat: heat.value }
    return inHeater.value ? { metal: 'nichrome' as const, heat: HEATER.temperature } : { metal: 'copper' as const, heat: ROOM }
  })
  /** The push on the drawn electrons. A set current needs a stronger push where more atoms are in the way. */
  const pushInside = computed(() => {
    const { heater } = look.value
    if (!heater && !exploring.value) return look.value.compareWidths ? WIDTHS_PUSH : SAME_PUSH
    const current = heater ? HEATER.current / HEATER_SLOWER : flow.value.current
    const room = heater ? inHeater.value ? HEATER.area : CABLE.area : AREAS[area.value]
    return blocksOf(seen.value.metal, seen.value.heat) * current / room / CROWDED
  })

  const guess = ref<string | null>(null)
  const live: Live = { temperature: ROOM, travelled: 0, pushTime: Infinity, sinceTest: 0 }

  // ---------- what the panels show, a few times a second
  const temperature = ref(ROOM)
  /** How often one electron bumps each second, and how many atoms the crowd drifts past. */
  const bumps = ref(0)
  const drift = ref(0)
  let readings: Reading[] = []
  let clock = 0
  let sinceReading = 0

  function read() {
    temperature.value = live.temperature
    if (!isInside.value) return
    const now = { time: clock, bumps: crowd.value.bumps, shift: crowd.value.shift }
    readings = [...readings, now].slice(-AVERAGE_OF)
    const first = readings[0]!
    const seconds = now.time - first.time
    if (seconds < TRUST_AFTER) return
    bumps.value = (now.bumps - first.bumps) / crowd.value.electrons.length / seconds
    drift.value = (now.shift - first.shift) / NEXT_ATOM / seconds
  }

  /** Lets the crowd get used to its wire, then measures it from here. */
  function measureAgain() {
    if (!isInside.value) return
    // Short, because a slow phone has to work this out before it can draw again.
    const SETTLING = 1.5
    const MEASURING = 3
    crowd.value.block(blocksOf(seen.value.metal, seen.value.heat))
    crowd.value.move(SETTLING, pushInside.value)
    const from = { time: clock - MEASURING, bumps: crowd.value.bumps, shift: crowd.value.shift }
    crowd.value.move(MEASURING, pushInside.value)
    bumps.value = (crowd.value.bumps - from.bumps) / crowd.value.electrons.length / MEASURING
    drift.value = (crowd.value.shift - from.shift) / NEXT_ATOM / MEASURING
    readings = [from]
  }

  const picture = computed<Picture>(() => ({
    ...plainPicture,
    view: view.value,
    closed: true,
    cells: cells.value,
    supply: look.value.supply ?? false,
    seeThrough: true,
    meterForBulb: look.value.meter ?? false,
    test: look.value.metal ? { metal: metal.value, area: AREAS[area.value], between: look.value.between ? length.value : null } : null,
    crowd: crowd.value,
    widest: comparing.value ? RADII.thick : WIRE_RADIUS,
    electrons: 'moving',
    followed: followed.value,
    metal: seen.value.metal,
    heat: seen.value.heat,
  }))

  const lab = {
    exploring, view, look, metal, area, length, heat, resistance, push, furthest, flow, inHeater, crowd, isInside, guess,
    live, temperature, bumps, drift, picture, biggest: crowds.thick,
    readings: computed(() => ({ push: push.value, current: flow.value.current, temperature: temperature.value })),

    /** Lets time pass. Called for every frame. */
    tick(seconds: number) {
      clock += seconds
      live.travelled += flow.value.current * TORCH_DRIFT * seconds
      if (!look.value.meter) live.temperature = warm(push.value, live.temperature, seconds, resistance.value)
      if (isInside.value) {
        crowd.value.block(blocksOf(seen.value.metal, seen.value.heat))
        crowd.value.move(seconds, pushInside.value)
      }
      sinceReading += seconds
      if (sinceReading < READ_EVERY) return
      sinceReading = 0
      read()
    },

    /** Puts everything back the way the lesson needs it, then shows one stop. */
    showStop(next: Look) {
      exploring.value = inHeater.value = false
      guess.value = null
      look.value = next
      metal.value = next.metal ?? 'copper'
      area.value = 'middle'
      length.value = next.between ?? 1
      heat.value = ROOM
      push.value = furthest.value = next.push ?? BULB.volts
      view.value = next.view
      live.temperature = flow.value.temperature
      read()
      measureAgain()
    },

    explore() {
      lab.showStop({ view: 'torch', metal: 'nichrome', between: 1 })
      exploring.value = true
    },

    pushWith(volts: number) {
      push.value = volts
      furthest.value = Math.max(furthest.value, volts)
    },

    use(next: Tested) {
      metal.value = next
      measureAgain()
    },

    heatTo(kelvin: number) {
      heat.value = kelvin
      // Readings from before would mix two heats.
      readings = []
    },

    cutTo(next: Area) {
      area.value = next
      measureAgain()
    },

    goInsideHeater(inside: boolean) {
      inHeater.value = inside
      view.value = inside ? 'bulb' : 'wire'
      measureAgain()
    },

    follow(electron: number) {
      chosen.value = { crowd: crowd.value, electron }
    },
  }
  return lab
}

const labKey: InjectionKey<Lab> = Symbol('resistance lab')
export const provideLab = (lab: Lab) => provide(labKey, lab)
export const useLab = () => inject(labKey)!
