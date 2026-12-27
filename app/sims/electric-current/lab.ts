import { computed, inject, provide, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import { createCrowd, DARTING, NEXT_ATOM, shareHeadingForward } from './crowd'
import type { Crowd } from './crowd'
import {
  BULB, driftSpeed, electronLife, pushMeetsAfter, pushOf, pushReached, ROOM, socketPush, steadyFlow, toCelsius, warm,
} from './engine'
import type { Cell } from './engine'

/** The torch, its battery, a piece of copper from inside, one electron up close, or the bulb's thin wire from inside. */
export type View = 'torch' | 'battery' | 'wire' | 'ride' | 'bulb'
/** Something that breaks the loop. */
export type Gap = 'cut' | 'plastic'
export type End = 'minus' | 'plus'

/** What a stop starts with. Whatever it leaves out is off. */
export interface Look {
  view: View
  /** The switch is closed. */
  closed?: boolean
  /** Free electrons stay out of the picture until the lesson has said what they are. */
  electrons?: 'hidden' | 'still' | 'moving'
  /** See through the torch's wire, to the electrons in it. */
  seeThrough?: boolean
  meters?: boolean
  arrows?: 'electrons' | 'exam'
  counting?: boolean
}

/** One moment on a graph. */
export interface Moment {
  time: number
  /** How far the crowd, and the followed electron, have moved along the wire. Counted in atoms. */
  crowd: number
  one: number
  /** The push, where 1 is what two cells give. */
  push: number
}

/** The thin wire has less room, so it gets a thinner piece and a stronger push. The real difference is far bigger. */
const THIN_RADIUS = 1.75
const THIN_PUSH = 3
/** The socket's swings and the bulb's glow are shown this many times slower. */
export const SOCKET_SLOWER = 300
/** The push running round the loop is shown this many times slower. */
export const PUSH_SLOWER = 1e9
/** Units of the picture that the torch's electrons move each second, for each ampere. Far faster than real. */
const TORCH_DRIFT = 40
/** Seconds between two readings. Reading more often would only make the numbers flicker. */
const READ_EVERY = 0.1
export const GRAPH_SECONDS = 20
/** Text shows both halves of a guessing stop at once when the lesson is written out. */
export const WRITTEN = 'written'

const fullCurrent = steadyFlow(pushOf([1, 1])).current
/** How slow the drift really is next to the darting, in the picture's units. */
const REAL_DRIFT = driftSpeed(fullCurrent) / electronLife.speed * DARTING

export type Lab = ReturnType<typeof createLab>
/** What the scene has to draw. */
export type Picture = Lab['picture']['value']
/** What changes with every frame. */
export type Live = Lab['live']

/** Everything that can change while a visitor plays with the torch. The scene and the panels only read from it. */
export function createLab() {
  const exploring = ref(false)
  const view = ref<View>('torch')

  // ---------- the torch
  const closed = ref(false)
  const cells = shallowRef<readonly Cell[]>([1, 1])
  const gap = ref<Gap | null>(null)
  /** The push comes from a socket's swapping current, not from the cells. */
  const socket = ref(false)
  const seeThrough = ref(false)
  const meters = ref(false)
  const arrows = ref<NonNullable<Look['arrows']> | null>(null)
  /** The end of the battery the visitor tapped, and how long ago. */
  const testedEnd = ref<End | null>(null)

  const isLoop = computed(() => closed.value && gap.value === null)
  /** What the cells or the socket push with. It's there even when a gap stops the flow. */
  const push = computed(() => socket.value ? BULB.volts : pushOf(cells.value))
  /** The push the loop feels. */
  const volts = computed(() => isLoop.value ? push.value : 0)
  /** What the circuit settles at. */
  const flow = computed(() => steadyFlow(volts.value))
  /** The current, where 1 is what two cells give. The drift grows in the same way. */
  const currentShare = computed(() => flow.value.current / fullCurrent)

  // ---------- inside the wire
  const copperCrowd = createCrowd()
  const thinCrowd = createCrowd(Math.random, THIN_RADIUS)
  const crowd = computed<Crowd>(() => view.value === 'bulb' ? thinCrowd : copperCrowd)
  const electrons = ref<NonNullable<Look['electrons']>>('hidden')
  /** The heat of the copper, in kelvin. */
  const copperHeat = ref(ROOM)
  /** The electron the visitor follows, by its number in each crowd. */
  const followed = ref(nearestToMiddle(copperCrowd))
  const thinFollowed = nearestToMiddle(thinCrowd)
  const followedNow = computed(() => view.value === 'bulb' ? thinFollowed : followed.value)
  const realSpeed = ref(false)

  // ---------- questions and counting
  const guess = ref<string | null>(null)
  const counting = ref(false)
  /** Where the counting ring is, from the middle of the picture. */
  const countingPlace = ref(0)
  const countFor = ref(1)
  const counted = ref(0)

  /** Changes with every frame. The scene reads it while drawing, so it doesn't have to be reactive. */
  const live = {
    temperature: ROOM,
    /** How far the torch's electrons have moved along the loop. */
    travelled: 0,
    /** Seconds since the switch was closed, for the slowed down replay. Infinity when there is none. */
    pushTime: Infinity,
    socketTime: 0,
    /** Seconds since an end of the battery was tapped. */
    sinceTest: 0,
    /** The push at this moment, where 1 is what two cells give. */
    push: 0,
  }

  // ---------- what the panels show, a few times a second
  const temperature = ref(ROOM)
  const forward = ref(0.5)
  const pushTime = ref(Infinity)
  const history = shallowRef<readonly Moment[]>([])
  let clock = 0
  let sinceReading = 0
  let startedAt = 0

  const measureAgain = () => {
    crowd.value.measureFromHere()
    startedAt = crowd.value.electrons[followedNow.value]!.x
    history.value = []
  }

  function read() {
    temperature.value = live.temperature
    pushTime.value = live.pushTime
    if (electrons.value !== 'moving') return
    forward.value = shareHeadingForward(crowd.value)
    const one = (crowd.value.electrons[followedNow.value]!.x - startedAt) / NEXT_ATOM
    const now: Moment = { time: clock, crowd: crowd.value.shift / NEXT_ATOM, one, push: live.push }
    history.value = [...history.value.filter(({ time }) => time > clock - GRAPH_SECONDS), now]
  }

  /** The torch's push and heat, a little later. */
  function runTorch(seconds: number) {
    if (live.pushTime < pushMeetsAfter) {
      live.pushTime += seconds / PUSH_SLOWER
      return
    }
    if (!socket.value || !isLoop.value) {
      live.push = currentShare.value
      live.temperature = warm(volts.value, live.temperature, seconds)
      return
    }
    live.socketTime += seconds / SOCKET_SLOWER
    // A socket's push peaks higher than its name says, so that on average it heats as much as a battery's.
    const swing = Math.SQRT2 * socketPush(live.socketTime)
    live.push = currentShare.value * swing
    live.temperature = warm(volts.value * swing, live.temperature, seconds / SOCKET_SLOWER)
  }

  const isInside = computed(() => view.value === 'wire' || view.value === 'ride' || view.value === 'bulb')

  const picture = computed(() => ({
    view: view.value,
    closed: closed.value,
    isLoop: isLoop.value,
    cells: cells.value,
    gap: gap.value,
    socket: socket.value,
    seeThrough: seeThrough.value,
    meters: meters.value,
    arrows: arrows.value,
    testedEnd: testedEnd.value,
    crowd: crowd.value,
    electrons: electrons.value,
    followed: followedNow.value,
    copperHeat: copperHeat.value,
    countingPlace: counting.value ? countingPlace.value : null,
  }))

  const lab = {
    picture,
    exploring, view, closed, cells, gap, socket, seeThrough, meters, arrows, testedEnd,
    isLoop, push, volts, flow, crowd, electrons, copperHeat, followed: followedNow, realSpeed, isInside,
    copperCrowd, guess, counting, countingPlace, countFor, counted,
    live, temperature, forward, pushTime, history,

    /** Lets time pass. Called for every frame. */
    tick(seconds: number) {
      runTorch(seconds)
      clock += seconds
      live.sinceTest += seconds
      live.travelled += live.push * fullCurrent * TORCH_DRIFT * seconds
      if (counting.value) counted.value = Math.min(countFor.value, counted.value + seconds)
      if (isInside.value && electrons.value === 'moving') {
        const strength = view.value === 'bulb' ? THIN_PUSH : realSpeed.value ? REAL_DRIFT : 1
        crowd.value.move(seconds, live.push * strength)
      }
      sinceReading += seconds
      if (sinceReading < READ_EVERY) return
      sinceReading = 0
      read()
    },

    /** Puts everything back the way the lesson needs it, then shows one stop. */
    showStop(look: Look) {
      exploring.value = socket.value = realSpeed.value = false
      gap.value = testedEnd.value = guess.value = null
      cells.value = [1, 1]
      copperHeat.value = ROOM
      closed.value = look.closed ?? false
      electrons.value = look.electrons ?? 'hidden'
      seeThrough.value = look.seeThrough ?? false
      meters.value = look.meters ?? false
      arrows.value = look.arrows ?? null
      counting.value = look.counting ?? false
      countingPlace.value = 0
      lab.count(1)
      view.value = look.view
      lab.settle()
      measureAgain()
    },

    /** Skips the waiting: the bulb is as hot as it will get. */
    settle() {
      live.pushTime = Infinity
      live.temperature = flow.value.temperature
      live.push = currentShare.value
      read()
    },

    flipSwitch() {
      closed.value = !closed.value
    },

    /** Closes the switch again, slowly enough to see the push run. The bulb starts cold. */
    replay() {
      closed.value = true
      live.pushTime = 0
      live.push = 0
      live.temperature = ROOM
      read()
    },

    testEnd(end: End) {
      testedEnd.value = end
      live.sinceTest = 0
    },

    follow(electron: number) {
      if (view.value === 'bulb') return
      followed.value = electron
      measureAgain()
    },

    count(seconds: number) {
      countFor.value = seconds
      counted.value = 0
    },

    /** Uses the socket, or the battery again. */
    plugIn(on: boolean) {
      socket.value = on
      live.socketTime = 0
      lab.settle()
      measureAgain()
    },

    goInsideBulb(inside: boolean) {
      view.value = inside ? 'bulb' : 'wire'
      measureAgain()
    },
  }
  return lab
}

/** An electron that is easy to see from the front. */
function nearestToMiddle({ electrons, wireRadius }: Crowd) {
  const away = electrons.map(({ x, y, z }) => Math.hypot(x, y, z - wireRadius / 2))
  return away.indexOf(Math.min(...away))
}

/** Is the push still running round the loop? */
export const isPushRunning = (seconds: number) => pushReached(seconds) < 1
export const celsiusOf = (kelvin: number) => Math.round(toCelsius(kelvin))

const labKey: InjectionKey<Lab> = Symbol('electric current lab')
export const provideLab = (lab: Lab) => provide(labKey, lab)
export const useLab = () => inject(labKey)!
