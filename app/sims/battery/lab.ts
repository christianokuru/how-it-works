import { computed, inject, provide, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import { cellResistance, HOURS_OF_LIGHT, pushBetween, pushWhen, THREE_CELLS_SPENT } from '../electricity/cell'
import type { Plate } from '../electricity/cell'
import { createCrowd } from '../electricity/crowd'
import { ROOM, steadyFlow, warm } from '../electricity/engine'
import type { Flow } from '../electricity/engine'
import { plainPicture } from '../electricity/picture'
import type { Live, Picture, View } from '../electricity/picture'
import { createPlates, DIP_SECONDS } from '../electricity/plates'
import type { IonKind, Side } from '../electricity/plates'

/** What the cells push through: the bulb, or a plain wire that lets everything through. */
export type Load = 'bulb' | 'wire'

/** What a stop starts with. Whatever it leaves out is off. */
export interface Look {
  view: View
  /** Glass cells in a row. */
  cells?: number
  closed?: boolean
  /** Shows one plate alone in its liquid. */
  only?: Side
  /** The plates that have been in the liquid long enough to settle. */
  settled?: 'zinc' | 'both'
  /** A wire joins the two plates in the liquid. */
  wired?: boolean
}

/** Units of the picture that the torch's electrons move each second, for each ampere. Far faster than real. */
const TORCH_DRIFT = 40
/** Seconds between two readings, and the seconds that readings are averaged over. */
const READ_EVERY = 0.2
const AVERAGE_OVER = 8
/** Seconds of the picture that settle a plate, worked out before it's shown. */
const SETTLING = 18
/** The model takes bigger steps while nobody is watching. */
const SETTLING_STEP = 0.5
/** Text shows both halves of a guessing stop at once when the lesson is written out. */
export const WRITTEN = 'written'

/** This lesson never goes inside the wire, so the smallest crowd will do. */
const wireCrowd = createCrowd(Math.random, 1.5)

interface Reading { time: number, volts: number, left: Record<Side, number>, landed: Record<Side, number>, wire: number, crossed: number }

export type Lab = ReturnType<typeof createLab>

/** Everything that can change while a visitor plays with the cells. The scene and the panels only read from it. */
export function createLab() {
  const exploring = ref(false)
  const view = ref<View>('torch')
  const look = shallowRef<Look>({ view: 'torch' })
  const guess = ref<string | null>(null)

  // ---------- cells on the table
  const count = ref(1)
  const closed = ref(false)
  const metals = shallowRef<readonly [Plate, Plate]>(['zinc', 'copper'])
  const load = ref<Load>('bulb')
  /** Hours the bulb has been on. */
  const hours = ref(0)
  const spent = computed(() => THREE_CELLS_SPENT[hours.value]!)
  /** The push of one cell, and of the whole row, with nothing connected. */
  const cellPush = computed(() => hours.value ? pushWhen(spent.value) : pushBetween(...metals.value))
  const fullPush = computed(() => count.value * cellPush.value)
  /** The resistance of the cells themselves. */
  const inside = computed(() => count.value * cellResistance())
  const flow = computed<Flow>(() => {
    const push = closed.value ? Math.abs(fullPush.value) : 0
    if (load.value === 'bulb') return steadyFlow(push, inside.value)
    const current = push / inside.value
    return { current, temperature: ROOM, bulbHeat: 0, wireHeat: current * push }
  })
  /** What is left of the push for the rest of the loop. */
  const pushLeft = computed(() => Math.abs(fullPush.value) - flow.value.current * inside.value)

  // ---------- the plates up close
  const plates = createPlates()
  const only = ref<Side | null>(null)
  const dipped = shallowRef<Record<Side, boolean>>({ minus: false, plus: false })
  const wired = ref(false)
  const charging = ref(false)
  /** The wall lets ions through. */
  const open = ref(true)
  const highlight = ref<IonKind | null>(null)
  const conditions = () => ({ dipped: dipped.value, wired: wired.value, charging: charging.value, open: open.value, copperLeft: 1 - spent.value })

  const live: Live = { temperature: ROOM, travelled: 0, pushTime: Infinity, sinceTest: 0 }

  // ---------- what the panels show, a few times a second
  const temperature = ref(ROOM)
  /** Electrons too many on the zinc, and missing on the copper. */
  const extra = ref(0)
  const missing = ref(0)
  /** The push between the plates, averaged, because single electrons make it jump. */
  const volts = ref(0)
  /** In the last seconds: atoms that left and ions that landed on each plate, electrons through the wire, ions through the wall. */
  const pace = shallowRef({ left: { minus: 0, plus: 0 }, landed: { minus: 0, plus: 0 }, wire: 0, crossed: 0 })
  let history: Reading[] = []
  let clock = 0
  let sinceReading = 0
  let sinceDip = Infinity
  let lastDipped: Side = 'minus'
  const before = (goal: Record<Side, boolean>) => ({ ...goal, [lastDipped]: false })

  function read() {
    temperature.value = live.temperature
    if (view.value !== 'liquid') return
    extra.value = 0 - plates.charge.minus
    missing.value = plates.charge.plus
    const now: Reading = { time: clock, volts: plates.volts, left: { ...plates.left }, landed: { ...plates.landed }, wire: plates.throughWire, crossed: plates.crossed }
    history = [...history.filter(({ time }) => time > clock - AVERAGE_OVER), now]
    volts.value = history.reduce((sum, reading) => sum + reading.volts, 0) / history.length
    const first = history[0]!
    const since = (kind: 'left' | 'landed') => ({ minus: now[kind].minus - first[kind].minus, plus: now[kind].plus - first[kind].plus })
    pace.value = { left: since('left'), landed: since('landed'), wire: now.wire - first.wire, crossed: now.crossed - first.crossed }
  }

  /** Starts with fresh plates. The ones that are already in the liquid have settled. */
  function settle(settled: Look['settled']) {
    plates.reset()
    dipped.value = { minus: settled !== undefined, plus: settled === 'both' }
    sinceDip = Infinity
    history = []
    if (!settled) return
    const resting = { ...conditions(), wired: false }
    for (let time = 0; time < SETTLING; time += SETTLING_STEP) plates.move(SETTLING_STEP, resting)
  }

  const picture = computed<Picture>(() => ({
    ...plainPicture,
    view: view.value,
    closed: closed.value,
    cells: [1],
    supply: false,
    seeThrough: true,
    noBulb: load.value === 'wire',
    jars: view.value === 'cut' ? null : { count: count.value, plates: metals.value, spent: spent.value },
    liquid: { plates, only: only.value, highlight: highlight.value, ...conditions() },
    crowd: wireCrowd,
    electrons: 'hidden',
    followed: 0,
    heat: ROOM,
  }))

  const lab = {
    exploring, view, look, guess, count, closed, metals, load, hours, spent, cellPush, fullPush, inside, flow, pushLeft,
    plates, only, dipped, wired, charging, open, highlight, live, temperature, extra, missing, volts, pace, picture, biggest: wireCrowd,
    readings: computed(() => ({ push: Math.abs(fullPush.value), current: flow.value.current, temperature: temperature.value })),

    /** Lets time pass. Called for every frame. */
    tick(seconds: number) {
      clock += seconds
      sinceDip += seconds
      live.travelled += flow.value.current * TORCH_DRIFT * seconds
      if (load.value === 'bulb') live.temperature = warm(closed.value ? Math.abs(fullPush.value) : 0, live.temperature, seconds, inside.value)
      if (view.value === 'liquid') {
        // A plate only starts to react when it has gone all the way in.
        const { dipped: goal, ...others } = conditions()
        const isIn = sinceDip > DIP_SECONDS
        plates.move(seconds, { ...others, dipped: isIn ? goal : before(goal) })
      }
      sinceReading += seconds
      if (sinceReading < READ_EVERY) return
      sinceReading = 0
      read()
    },

    /** Puts everything back the way the lesson needs it, then shows one stop. */
    showStop(next: Look) {
      exploring.value = charging.value = false
      guess.value = highlight.value = null
      look.value = next
      count.value = next.cells ?? 1
      closed.value = next.closed ?? false
      metals.value = ['zinc', 'copper']
      load.value = 'bulb'
      hours.value = 0
      only.value = next.only ?? null
      wired.value = next.wired ?? false
      open.value = true
      view.value = next.view
      live.temperature = flow.value.temperature
      if (next.view === 'liquid') settle(next.settled)
      read()
    },

    explore() {
      lab.showStop({ view: 'torch', cells: 3, closed: true })
      wired.value = true
      settle('both')
      exploring.value = true
    },

    flipSwitch() {
      closed.value = !closed.value
      wired.value = closed.value
    },

    /** Puts one more plate in the liquid. */
    dip(side: Side) {
      dipped.value = { ...dipped.value, [side]: true }
      lastDipped = side
      sinceDip = 0
      history = []
    },

    /** Joins the plates, or changes how. The averages start again, so they don't mix before and after. */
    join(change: { wired?: boolean, charging?: boolean, open?: boolean }) {
      wired.value = change.wired ?? wired.value
      charging.value = change.charging ?? charging.value
      open.value = change.open ?? open.value
      history = []
      read()
    },

    burn(time: number) {
      hours.value = Math.min(HOURS_OF_LIGHT, time)
    },
  }
  return lab
}

const labKey: InjectionKey<Lab> = Symbol('battery lab')
export const provideLab = (lab: Lab) => provide(labKey, lab)
export const useLab = () => inject(labKey)!
