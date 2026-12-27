import {
  AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, LineBasicMaterial,
  LineSegments, Mesh, Object3D, Points, PointsMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3,
} from 'three'
import type { CanvasTexture, Material, PerspectiveCamera, Scene } from 'three'
import { flat, glowSprite, smooth, solid } from '../core/looks'
import type { Point } from '../core/types'
import { ATOM_RADIUS, ELECTRON_RADIUS, NEXT_ATOM, PIECE, WIRE_RADIUS } from './crowd'
import type { Crowd, Electron } from './crowd'
import { brightnessOf, shakeOf, toKelvin } from './engine'
import { colours, forScreen, hotColour, metalColours } from './looks'
import type { Live, Picture } from './picture'

/** Both ends of the piece fade away between these places. */
const FADE_FROM = 9.6
const FADE_TO = 11.9
/** An electron this far from the middle can still be tapped. */
export const TAP_REACH = 9
const TRAIL = 220
const HOOPS = 6
/** Seconds between two bends of the trail, when there is no bump. */
const TRAIL_EVERY = 0.12
/** Hot copper starts to glow at about this heat. */
const FIRST_GLOW = toKelvin(525)
const FULL_GLOW = toKelvin(1300)
/** Nichrome is about 20% chromium. */
const SECOND_SHARE = 0.2
const UP = new Vector3(0, 1, 0)
const STRAIGHT = new Quaternion()

/** A place along the wire, as seen from the middle of the picture. The piece repeats. */
const wrap = (x: number) => ((x + PIECE / 2) % PIECE + PIECE) % PIECE - PIECE / 2
const shownAt = (x: number) => 1 - smooth(Math.abs(x), FADE_FROM, FADE_TO)

/** A piece of wire from the inside: atoms, free electrons, and the path of the one being followed. */
export function createInside(scene: Scene, glowPicture: CanvasTexture, biggest: Crowd) {
  const count = biggest.atoms.length
  const group = new Group()
  scene.add(group)
  const dummy = new Object3D()
  const colour = new Color()
  const glowing = new Color()
  const along = new Vector3()

  const many = (geometry: BufferGeometry, look: Material, size: number) => {
    const mesh = new InstancedMesh(geometry, look, size)
    mesh.frustumCulled = false
    for (let i = 0; i < size; i++) mesh.setColorAt(i, colour.set(0xffffff))
    group.add(mesh)
    return mesh
  }
  const add = (geometry: BufferGeometry, look: Material) => {
    const mesh = new Mesh(geometry, look)
    group.add(mesh)
    return mesh
  }

  const atomLook = solid(0xffffff, { roughness: 0.38 })
  const atoms = many(new SphereGeometry(ATOM_RADIUS, 24, 16), atomLook, count)
  const dots = many(new SphereGeometry(ELECTRON_RADIUS, 16, 12), flat(0xffffff), count)

  /** A short line behind each electron shows where it came from. */
  const tailPlaces = new Float32Array(count * 6)
  const tailColours = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) tailColours.set([0.56, 0.86, 1, 0.02, 0.03, 0.04], i * 6)
  const tails = new LineSegments(
    new BufferGeometry().setAttribute('position', new BufferAttribute(tailPlaces, 3)).setAttribute('color', new BufferAttribute(tailColours, 3)),
    new LineBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false }),
  )
  const haloPlaces = new Float32Array(count * 3)
  const halos = new Points(
    new BufferGeometry().setAttribute('position', new BufferAttribute(haloPlaces, 3)),
    new PointsMaterial({ map: glowPicture, color: colours.electronGlow, size: 0.75, transparent: true, blending: AdditiveBlending, depthWrite: false }),
  )
  tails.frustumCulled = halos.frustumCulled = false
  group.add(tails, halos)

  const gold = add(new SphereGeometry(0.2, 20, 14), flat(colours.followed, { depthTest: false, transparent: true }))
  gold.renderOrder = 6
  const goldGlow = glowSprite(glowPicture, colours.followedGlow, 1.9, true)
  group.add(goldGlow)
  const path = many(new CylinderGeometry(0.035, 0.035, 1, 6), flat(0xffffff, { transparent: true, opacity: 0.85, depthTest: false }), TRAIL)

  const wall = add(
    new CylinderGeometry(1, 1, PIECE * 2, 40, 1, true).rotateZ(Math.PI / 2),
    flat(0x5c7686, { transparent: true, opacity: 0.09, side: BackSide, depthWrite: false }),
  )
  const hoops = Array.from({ length: HOOPS }, () => add(new TorusGeometry(1, 0.007, 6, 64).rotateY(Math.PI / 2), flat(colours.outline)))
  const countingRing = add(new TorusGeometry(WIRE_RADIUS + 0.12, 0.07, 10, 72).rotateY(Math.PI / 2), flat(colours.followed))

  // An arrow under the wire. Its length is how fast the whole crowd moves, measured from the electrons.
  const arrowLook = flat(colours.electron)
  const shaft = add(new CylinderGeometry(0.09, 0.09, 1, 10).rotateZ(Math.PI / 2), arrowLook)
  const head = add(new ConeGeometry(0.28, 0.62, 16).rotateZ(-Math.PI / 2), arrowLook)

  const phases = biggest.atoms.map(() => Math.random() * 100)
  /** Decides which atoms are of the second kind in a mix. */
  const kinds = biggest.atoms.map(() => Math.random())
  let centre = 0
  let crowd = biggest
  let trail: Point[] = []
  let followed = -1
  let bumpsSeen = 0
  let sinceBend = 0
  let drift = 0
  /** Goes from 0 to 1 while a new piece of wire appears. */
  let appeared = 1

  function setPart(mesh: InstancedMesh, index: number, size: number) {
    dummy.scale.setScalar(Math.max(0.0001, size))
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  }

  /** How clearly an atom is drawn: it never blocks the camera, or the electron the camera is next to. */
  function clearness(x: number, y: number, z: number, camera: PerspectiveCamera, target: Electron, riding: boolean) {
    const { x: cx, y: cy, z: cz } = camera.position
    const [px, py, pz] = [x - cx, y - cy, z - cz]
    if (!riding) return smooth(Math.hypot(px, py, pz), 0.8, 2)
    const [gx, gy, gz] = [wrap(target.x - centre) - cx, target.y - cy, target.z - cz]
    const share = Math.max(0, Math.min(1, (px * gx + py * gy + pz * gz) / (gx * gx + gy * gy + gz * gz)))
    const side = Math.hypot(px - share * gx, py - share * gy, pz - share * gz)
    return share < 0.93 ? smooth(side, 0.45, 1.1) : 1
  }

  function drawAtoms(picture: Picture, live: Live, camera: PerspectiveCamera, now: number, target: Electron) {
    const heat = picture.heat ?? live.temperature
    // The average shake in all directions together, turned into the reach of a swing in each one.
    const reach = shakeOf(heat, picture.metal) * NEXT_ATOM * Math.sqrt(2 / 3)
    const glow = picture.metal === 'tungsten' ? forScreen(brightnessOf(heat) * 1.5) : 0.75 * smooth(heat, FIRST_GLOW, FULL_GLOW)
    hotColour(Math.max(900, heat), glowing)
    const { atom: first, second = first } = metalColours[picture.metal]
    atomLook.emissive.copy(glowing).multiplyScalar(glow * 0.8)

    crowd.atoms.forEach((atom, i) => {
      const x = wrap(atom.x - centre)
      const time = now * 0.011 + phases[i]!
      atoms.setColorAt(i, colour.set(kinds[i]! < SECOND_SHARE ? second : first).lerp(glowing, Math.min(1, glow * 1.3)))
      dummy.position.set(x + Math.sin(time * 2.1) * reach, atom.y + Math.sin(time * 2.7 + 1) * reach, atom.z + Math.sin(time * 2.3 + 2) * reach)
      setPart(atoms, i, shownAt(x) * clearness(x, atom.y, atom.z, camera, target, picture.view === 'ride') * appeared)
    })
    atoms.count = crowd.atoms.length
    atoms.instanceMatrix.needsUpdate = atoms.instanceColor!.needsUpdate = true
  }

  function drawElectrons(picture: Picture, camera: PerspectiveCamera) {
    const { x: cx, y: cy, z: cz } = camera.position
    const isMoving = picture.electrons === 'moving'
    crowd.electrons.forEach((electron, i) => {
      const x = wrap(electron.x - centre)
      const { y, z } = electron
      const size = i === followed ? 0 : shownAt(x) * smooth(Math.hypot(x - cx, y - cy, z - cz), 0.7, 1.6) * appeared
      const tail = isMoving ? 0.2 * size : 0
      dummy.position.set(x, y, z)
      setPart(dots, i, size)
      dots.setColorAt(i, colour.set(colours.electron))
      tailPlaces.set([x, y, z, x - electron.vx * tail, y - electron.vy * tail, z - electron.vz * tail], i * 6)
      haloPlaces.set(size > 0.05 ? [x, y, z] : [0, -999, 0], i * 3)
    })
    const shown = crowd.electrons.length
    dots.count = shown
    tails.geometry.setDrawRange(0, shown * 2)
    halos.geometry.setDrawRange(0, shown)
    dots.instanceMatrix.needsUpdate = dots.instanceColor!.needsUpdate = true
    tails.geometry.attributes.position!.needsUpdate = halos.geometry.attributes.position!.needsUpdate = true
  }

  /** The gold one, and the path it has taken. */
  function drawFollowed(electron: Electron, seconds: number) {
    sinceBend += seconds
    if (electron.bumps !== bumpsSeen || sinceBend > TRAIL_EVERY) {
      bumpsSeen = electron.bumps
      sinceBend = 0
      trail.push([electron.x, electron.y, electron.z])
      if (trail.length > TRAIL) trail = trail.slice(-TRAIL)
    }
    gold.position.set(electron.x - centre, electron.y, electron.z)
    goldGlow.position.copy(gold.position)

    for (let i = 0; i < TRAIL; i++) {
      const from = trail[i]
      const to = trail[i + 1] ?? (from && [electron.x, electron.y, electron.z] as const)
      dummy.scale.setScalar(0.0001)
      dummy.quaternion.copy(STRAIGHT)
      if (from && to && Math.abs(from[0] - centre) < 13) {
        along.set(to[0] - from[0], to[1] - from[1], to[2] - from[2])
        const length = along.length()
        dummy.position.set((from[0] + to[0]) / 2 - centre, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2)
        if (length > 0.001) {
          dummy.quaternion.setFromUnitVectors(UP, along.divideScalar(length))
          dummy.scale.set(1, length, 1)
        }
      }
      dummy.updateMatrix()
      path.setMatrixAt(i, dummy.matrix)
      path.setColorAt(i, colour.set(colours.followed).multiplyScalar(0.25 + 0.7 * i / trail.length))
    }
    dummy.quaternion.copy(STRAIGHT)
    path.instanceMatrix.needsUpdate = path.instanceColor!.needsUpdate = true
  }

  function drawFrame(picture: Picture, seconds: number) {
    const radius = crowd.wireRadius
    wall.scale.set(1, radius, radius)
    hoops.forEach((hoop, i) => {
      hoop.position.x = wrap(i * PIECE / HOOPS - centre)
      hoop.scale.set(1, radius, radius)
      hoop.visible = Math.abs(hoop.position.x) < 11
    })
    countingRing.visible = picture.countingPlace !== null
    countingRing.position.x = picture.countingPlace ?? 0

    // One frame is too short to measure the crowd by, so the arrow follows the average of about a second.
    drift += (crowd.drift - drift) * Math.min(1, seconds * 1.5)
    const length = drift * 2.4
    const way = Math.sign(length) || 1
    const y = -radius - 0.95
    shaft.visible = head.visible = picture.electrons === 'moving' && picture.view !== 'ride' && Math.abs(length) > 0.45
    shaft.scale.x = Math.abs(length)
    shaft.position.y = head.position.y = y
    head.position.x = length / 2 + 0.25 * way
    head.rotation.y = way < 0 ? Math.PI : 0
  }

  const followedElectron = () => crowd.electrons[followed]!

  /** Slides the picture along the wire, so the followed electron stays in sight. */
  function slide(picture: Picture, seconds: number) {
    if (picture.countingPlace !== null) return
    const gap = followedElectron().x - centre
    if (picture.view === 'ride') centre += gap * Math.min(1, seconds * 6)
    else if (Math.abs(gap) > 2.6) centre += gap * Math.min(1, seconds * 1.3)
  }

  return {
    show(picture: Picture) {
      if (picture.crowd === crowd && picture.followed === followed) return
      if (picture.crowd !== crowd) appeared = 0
      crowd = picture.crowd
      followed = picture.followed
      trail = []
      const { x } = followedElectron()
      // The piece repeats, so we can stand next to the electron without moving the picture.
      centre += PIECE * Math.round((x - centre) / PIECE)
      if (appeared === 0) centre = x
    },

    draw(picture: Picture, live: Live, camera: PerspectiveCamera, seconds: number, now: number) {
      appeared = Math.min(1, appeared + seconds * 2.5)
      const electron = followedElectron()
      const areShown = picture.electrons !== 'hidden'
      slide(picture, seconds)
      drawAtoms(picture, live, camera, now, electron)
      for (const part of [dots, tails, halos, gold, goldGlow, path]) part.visible = areShown
      if (areShown) {
        drawElectrons(picture, camera)
        drawFollowed(electron, picture.electrons === 'moving' ? seconds : 0)
      }
      drawFrame(picture, seconds)
    },

    /** Where the followed electron is in the picture. */
    followedAt: (): Point => {
      const { x, y, z } = followedElectron()
      return [wrap(x - centre), y, z]
    },
    electronsAt: () => crowd.electrons.map(({ x, y, z }): Point => [wrap(x - centre), y, z]),

    get visible() { return group.visible },
    set visible(shown: boolean) {
      group.visible = shown
    },
  }
}
