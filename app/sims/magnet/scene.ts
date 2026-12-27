import { BoxGeometry } from 'three'
import type { Shot } from '../core/camera'
import { createBuilder } from '../core/builder'
import { solid } from '../core/looks'
import type { FindNearest } from '../core/view'
import { createWorld } from '../core/world'
import { createGlobe, RADIUS } from './globe'
import { createGrid } from './grid'
import { colours, createLetters } from './looks'
import type { Live, Picture } from './picture'
import { createTableTop, HEIGHT, LONG, NAIL_LENGTH } from './tableTop'

/** What the visitor touched in the picture. */
export type Tapped = { what: 'magnet' | 'nail' } | { what: 'atom', atom: number }

export interface SceneOptions {
  /** The visitor asked for less movement. */
  calm: boolean
  live: Live
  onTap: (tapped: Tapped) => void
  onZoom: (zoom: number) => void
}

const START_DISTANCE = 300
/** The slice and the atoms are in the middle of the nail. */
const INSIDE = [20, HEIGHT, 0] as const
const MOST_NEEDLES = 18 * 9 * 2
const MOST_ATOMS = 8 * 5 * 4
/** Inside the nail, the table would only be in the way. */
const INSIDE_FROM = 75
/** The end of the magnet next to the slice: its thickness, and how far away it can be. */
const POLE = { thick: 3, away: 5 } as const

/** Magnets on a table, the inside of a nail, and the Earth. It only draws: it is told what to show, and reports what the visitor touches. */
export function createScene(host: HTMLElement, { calm, live, onTap, onZoom }: SceneOptions) {
  let picture: Picture | null = null
  const world = createWorld(host, { calm, startDistance: START_DISTANCE, shot: () => picture && shotOf(picture), draw, onTap: touch, onZoom })
  const { scene, fit } = world
  const letters = createLetters()
  const tableTop = createTableTop(scene, letters)
  const patches = createGrid(scene, { at: INSIDE, most: MOST_NEEDLES })
  const atoms = createGrid(scene, { at: INSIDE, most: MOST_ATOMS, atoms: true })
  const globe = createGlobe(scene, letters)
  const poleLook = solid(colours.north)
  const { add } = createBuilder(patches.group)
  const pole = add(new BoxGeometry(POLE.thick, 11, 4), poleLook)

  function shotOf({ view, bars, body, pole, compasses }: Picture): Shot {
    switch (view) {
      case 'table': {
        if (bars) return { target: [0, 0, 0], distance: compasses === 'one' ? fit(88, 122) : fit(118, 156), turn: 0, tilt: 1.05, sway: 0.04 }
        // Keeps the magnet and the thing in front of it in the middle, and comes closer when they do.
        const from = live.magnet - LONG
        const to = live.thing + (body?.kind === 'magnet' ? LONG : NAIL_LENGTH)
        return { target: [(from + to) / 2, HEIGHT - 2, 0], distance: fit(62, to - from + 22), turn: 0.12, tilt: 0.5, sway: 0.06 }
      }
      case 'patches': return { target: [INSIDE[0] - (pole ? 3 : 0), INSIDE[1], 0], distance: fit(12.6, pole ? 27.5 : 20.5), turn: 0.1, tilt: 0.12, sway: 0.06 }
      case 'atoms': return { target: INSIDE, distance: fit(6.8, 9.6), turn: 0.24, tilt: 0.2, sway: 0.1 }
      case 'earth': return { target: [0, 0, 0], distance: fit(RADIUS * 2 + 24, RADIUS * 2 + 16), turn: 0.12, tilt: 0.14, sway: 0.05 }
    }
  }

  function draw(seconds: number, _now: number, distance: number) {
    if (!picture) return
    const { view } = picture
    const isInside = view === 'patches' || view === 'atoms'
    globe.group.visible = view === 'earth'
    tableTop.group.visible = view === 'table' || (isInside && distance > INSIDE_FROM)
    patches.group.visible = view === 'patches' && distance <= INSIDE_FROM
    atoms.group.visible = view === 'atoms' && distance <= INSIDE_FROM
    if (tableTop.group.visible) tableTop.draw(live, seconds, calm)
    if (patches.group.visible) patches.draw(picture.patches)
    if (atoms.group.visible) atoms.draw(picture.atoms)
  }

  function touch(findNearest: FindNearest) {
    if (!picture) return
    if (picture.view === 'atoms') {
      const atom = findNearest(atoms.places(picture.atoms))
      if (atom !== null) onTap({ what: 'atom', atom })
    }
    if (picture.view !== 'table' || picture.bars) return
    const { magnet, thing } = live
    const found = findNearest([[magnet - 12, HEIGHT, 0], [magnet - 25, HEIGHT, 0], [magnet - 38, HEIGHT, 0], [thing + 10, 3, 0], [thing + 28, 3, 0]])
    if (found !== null) onTap({ what: found < 3 ? 'magnet' : 'nail' })
  }

  return {
    show(next: Picture) {
      picture = next
      tableTop.show(next)
      globe.show(next.latitude)
      pole.visible = Boolean(next.pole)
      if (!next.pole) return
      poleLook.color.set(next.pole.way === 1 ? colours.north : colours.south)
      pole.position.x = -(9.3 + POLE.thick / 2 + POLE.away * (1 - next.pole.near))
    },
    straighten: world.straighten,
    setLabels: world.setLabels,
    dispose: world.dispose,
  }
}
