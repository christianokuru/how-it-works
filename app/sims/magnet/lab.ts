import { computed, inject, provide, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import { cutInto, fieldAt } from './field'
import { ironNailAt } from './nail'
import type { NailMetal } from './nail'
import { createNeedles, shakingAt } from './needles'
import type { Compasses, Live, Picture, View } from './picture'
import { createTable, FURTHEST, pullAt, START_GAP, walkedTo } from './table'
import type { Body } from './table'

export type NailKind = 'iron' | 'steel'
/** What is on the table: something in front of the magnet, or a magnet alone with compasses round it. */
export type Things = NailMetal | 'magnet' | 'compasses'

/** What a stop starts with. */
export interface Look {
  view: View
  things?: Things
  /** How far the magnet has already moved towards the thing, in millimetres. */
  moved?: number
  /** The nail can't slide, and arrows show what pulls it. */
  held?: boolean
  compasses?: Compasses
}

/** How the needles of soft iron and of steel differ: steel has carbon in it, and its needles are harder to turn. */
const SLICE = { size: [18, 9, 2], flat: 1, selfPush: 1 } as const
const KINDS = { iron: { ...SLICE, grain: 0.25 }, steel: { ...SLICE, grain: 0.75, stuck: 0.12 } } as const
export const ROOM = 20
/** Model time that passes each second: slow enough to watch one atom, fast enough to see patches grow. */
const PACE = { patches: 8, atoms: 1.6 }
/** Model time that lets patches form, before they are shown. */
const FORMING = 7
/** Touching a nail with a magnet, all along it, lines up everything. In units of the needles' hold on each other. */
const STROKE = 1.6
const STROKE_SECONDS = 4
/** Pieces of a cut magnet are drawn this far apart, in metres. */
const APART = 0.014
const READ_EVERY = 0.2
/** The share of the old value that stays in an average with every reading. */
const SMOOTHING = 0.8
export const WRITTEN = 'written'

export type Lab = ReturnType<typeof createLab>

/** Everything that can change while a visitor plays with the magnets. The scene and the panels only read from it. */
export function createLab() {
  const exploring = ref(false)
  const view = ref<View>('table')
  const guess = ref<string | null>(null)

  // ---------- on the table
  const table = createTable()
  const live: Live = { magnet: -START_GAP, thing: 0, walked: 0 }
  const things = ref<Things>('iron')
  const same = ref(false)
  const way = ref<1 | -1>(1)
  const moved = ref(0)
  const held = ref(false)
  const compasses = ref<Compasses>('one')
  const walked = ref(0.1)
  const pieces = ref(1)
  const body = computed<Body | null>(() => things.value === 'compasses' ? null : things.value === 'magnet' ? { kind: 'magnet', same: same.value } : { kind: 'nail', metal: things.value })
  const bars = computed(() => things.value === 'compasses' ? cutInto(pieces.value, APART) : null)
  /** Of the field where the compass is, in teslas. */
  const strength = computed(() => Math.hypot(...fieldAt(cutInto(1, 0), walkedTo(walked.value))))
  const gap = ref(START_GAP)
  const pull = computed(() => body.value ? pullAt(body.value, gap.value) : 0)

  // ---------- inside the nail
  const kind = ref<NailKind>('iron')
  const patches = shallowRef(createNeedles(KINDS.iron))
  const atoms = createNeedles({ size: [8, 5, 4], endless: true })
  const temperature = ref(ROOM)
  /** The magnet is next to the nail. */
  const magnetHere = ref(false)
  const stroking = ref(0)
  /** What the magnet does to the whole nail at this gap. */
  const nail = computed(() => ironNailAt((START_GAP - moved.value + 0.3) / 1000))
  const linedUp = ref(0)

  const picture = computed<Picture>(() => ({
    view: view.value,
    bars: bars.value,
    way: way.value,
    body: body.value,
    forces: held.value ? nail.value : null,
    compasses: things.value === 'compasses' ? compasses.value : null,
    patches: patches.value,
    atoms,
    pole: stroking.value ? { way: way.value, near: 1 } : magnetHere.value ? { way: way.value, near: moved.value / FURTHEST } : null,
    latitude: latitude.value,
  }))
  const latitude = ref(0)

  let sinceReading = 0
  function read(share = 1 - SMOOTHING) {
    gap.value = Math.max(0, table.gap)
    const { total } = view.value === 'atoms' ? atoms : patches.value
    // Single atoms can agree on any direction. A nail's ends are left and right.
    const now = view.value === 'atoms' ? Math.hypot(...total) : total[0]
    linedUp.value += (now - linedUp.value) * share
  }

  const lab = {
    exploring, view, guess, live, things, same, way, moved, held, compasses, walked, pieces, body, strength, gap, pull,
    kind, patches, atoms, temperature, magnetHere, stroking, nail, linedUp, latitude, picture,

    /** Lets time pass. Called for every frame. */
    tick(seconds: number) {
      if (view.value === 'table' && body.value) {
        table.slideTo(moved.value)
        table.move(seconds, body.value, held.value)
      }
      live.magnet = table.magnet
      live.thing = table.thing
      live.walked += (walked.value - live.walked) * Math.min(1, seconds * 8)
      if (view.value === 'patches') {
        stroking.value = Math.max(0, stroking.value - seconds)
        // Soft iron works against its own ends. That balance is what `selfPush` stands for, so the field is measured in it.
        const field = stroking.value ? STROKE : magnetHere.value ? nail.value.linedUp * SLICE.selfPush : 0
        patches.value.move(seconds * PACE.patches, field * way.value, shakingAt(ROOM))
      }
      if (view.value === 'atoms') atoms.move(seconds * PACE.atoms, 0, shakingAt(temperature.value))
      sinceReading += seconds
      if (sinceReading < READ_EVERY) return
      sinceReading = 0
      read()
    },

    /** Puts everything back the way the lesson needs it, then shows one stop. */
    showStop(look: Look) {
      exploring.value = same.value = false
      guess.value = null
      view.value = look.view
      things.value = look.things ?? 'iron'
      moved.value = look.moved ?? 0
      held.value = look.held ?? false
      compasses.value = look.compasses ?? 'one'
      pieces.value = way.value = 1
      walked.value = 0.1
      latitude.value = 0
      table.reset(moved.value)
      temperature.value = ROOM
      magnetHere.value = false
      if (look.view === 'patches') lab.useNail('iron')
      if (look.view === 'atoms') atoms.align()
      read(1)
    },

    explore() {
      lab.showStop({ view: 'table' })
      lab.useNail('iron')
      atoms.align()
      magnetHere.value = exploring.value = true
    },

    /** Puts something else in front of the magnet, back at the start. */
    use(next: Things) {
      things.value = next
      lab.putBack()
    },
    putBack() {
      moved.value = 0
      table.reset()
      read(1)
    },

    /** Takes a fresh slice of iron or steel. Its patches have just formed. */
    useNail(next: NailKind) {
      kind.value = next
      stroking.value = 0
      patches.value = createNeedles(KINDS[next])
      patches.value.shuffle()
      patches.value.move(FORMING, 0, shakingAt(ROOM))
      read(1)
    },
    /** So hot that nothing lines up, and cold again. The patches form while the visitor watches. */
    heatAndCool: () => patches.value.shuffle(),
    stroke() {
      stroking.value = STROKE_SECONDS
    },
    turnRound() {
      way.value = way.value === 1 ? -1 : 1
    },
    flipAtom: (index = Math.floor(Math.random() * atoms.count)) => atoms.flip(index),
  }
  return lab
}

const labKey: InjectionKey<Lab> = Symbol('magnet lab')
export const provideLab = (lab: Lab) => provide(labKey, lab)
export const useLab = () => inject(labKey)!
