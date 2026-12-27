import {
  BoxGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, Object3D, PointLight,
  SphereGeometry, TubeGeometry, Vector3,
} from 'three'
import type { BufferGeometry, CanvasTexture, Material, Scene } from 'three'
import type { Point } from '../core/types'
import { WIRE_RADIUS } from './crowd'
import { brightnessOf, pushMeetsAfter, pushReached } from './engine'
import {
  awayFromSwitch, BATTERY_AT, BULB_AT, CELL_LENGTH, ENDS, LAMP_AT, loopAt, METERS, PIECE_FROM, PIECE_TO, POSTS, shareAt, SWITCH_AT, TEST_FROM, TEST_TO, testEnd,
} from './layout'
import { colours, flat, forScreen, glowSprite, hotColour, smooth, solid } from './looks'
import { createDryCell, createJars } from './jars'
import type { End, Live, Picture } from './picture'
import { createTestWire, leadAt } from './testWire'

const BEADS = 150
const ARROWS = 14
/** The electrons that show what each end of the battery does: how close to it and how far from it they get. */
const TEST_NEAR = 7
const TEST_FAR = 22
const TEST_SPEED = 8
const OPEN_ANGLE = -0.62
const LOOP_LENGTH = 400

const place = (point: Point) => new Vector3(...point)

/** A piece of wire that follows the loop from one share of it to another. */
function wireBetween(from: number, to: number, lift: { start?: Point, end?: Point } = {}) {
  const steps = Math.max(2, Math.round((to - from) * 120))
  const points = Array.from({ length: steps + 1 }, (_, step) => place(loopAt(from + (to - from) * step / steps)))
  if (lift.start) points.unshift(place(lift.start))
  if (lift.end) points.push(place(lift.end))
  return new TubeGeometry(new CatmullRomCurve3(points, false, 'catmullrom', 0.2), steps * 2, WIRE_RADIUS, 16)
}

/** The whole torch, opened up. It is told what to show, and what changes with every frame. */
export function createTorch(scene: Scene, glowPicture: CanvasTexture) {
  const group = new Group()
  scene.add(group)
  const dummy = new Object3D()
  const colour = new Color()

  const add = (geometry: BufferGeometry, look: Material, [x, y, z]: Point = [0, 0, 0], to: Object3D = group) => {
    const mesh = new Mesh(geometry, look)
    mesh.position.set(x, y, z)
    to.add(mesh)
    return mesh
  }
  const many = (geometry: BufferGeometry, look: Material, count: number) => {
    const mesh = new InstancedMesh(geometry, look, count)
    mesh.frustumCulled = false
    group.add(mesh)
    return mesh
  }
  const put = (mesh: InstancedMesh, index: number, [x, y, z]: Point, size: number) => {
    dummy.position.set(x, y, z)
    dummy.scale.setScalar(Math.max(0.0001, size))
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  }
  const lying = (radius: number, length: number, corners = 40) => new CylinderGeometry(radius, radius, length, corners).rotateZ(Math.PI / 2)

  // ---------- wire
  const copper = solid(colours.copper, { roughness: 0.32, metalness: 0.25, transparent: true })
  const metal = solid(colours.metal, { roughness: 0.3, metalness: 0.3 })
  const shares = {
    minus: shareAt([ENDS[0][0], 0, ENDS[0][2]]),
    firstPost: shareAt(POSTS[0]),
    secondPost: shareAt(POSTS[1]),
    pieceFrom: shareAt(PIECE_FROM),
    pieceTo: shareAt(PIECE_TO),
    bulb: shareAt(BULB_AT),
    plus: shareAt([ENDS[1][0], 0, ENDS[1][2]]),
  }
  const backWires = [add(wireBetween(shares.minus - 0.004, shares.firstPost), copper), add(wireBetween(shares.bulb, shares.plus + 0.004), copper)]
  const frontWires = [add(wireBetween(shares.secondPost, shares.pieceFrom), copper), add(wireBetween(shares.pieceTo, shares.bulb), copper)]
  /** What is left of the front when a test wire takes its middle. */
  const testLeads = [
    add(wireBetween(shares.secondPost, shareAt([TEST_FROM, 0, 0])), copper),
    add(wireBetween(shareAt([TEST_TO, 0, 0]), shares.bulb), copper),
  ]
  const testWire = createTestWire(copper)
  group.add(testWire.group)
  const piece = add(wireBetween(shares.pieceFrom, shares.pieceTo), copper)
  const plastic = add(lying(WIRE_RADIUS * 1.25, PIECE_TO[0] - PIECE_FROM[0]), solid(colours.plastic), [(PIECE_FROM[0] + PIECE_TO[0]) / 2, 0, 0])
  for (const wire of [...backWires, ...frontWires, ...testLeads, piece]) wire.renderOrder = 2

  // ---------- battery
  const [batteryX, batteryY, batteryZ] = BATTERY_AT
  const cells = [-CELL_LENGTH / 2, CELL_LENGTH / 2].map((x) => {
    const cell = new Group()
    cell.position.set(batteryX + x, batteryY, batteryZ)
    group.add(cell)
    add(lying(11, 37), solid(colours.cell), [-0.5, 0, 0], cell)
    // The + end has a lighter band and a small knob.
    add(lying(11.15, 11), solid(colours.cellBand), [11, 0, 0], cell)
    add(lying(3.4, 3.5, 24), metal, [19.5, 0, 0], cell)
    return cell
  })
  /** Fills the place of a cell that was taken out. */
  const link = add(lying(WIRE_RADIUS, CELL_LENGTH, 20), metal, [CELL_LENGTH / 2, batteryY, batteryZ])
  for (const [x, y, z] of ENDS) add(new CylinderGeometry(4.6, 4.6, 5, 24).rotateZ(Math.PI / 2), metal, [x, y - 1.5, z])
  const supply = add(new BoxGeometry(80, 24, 24), solid(colours.cell), BATTERY_AT)

  const jars = createJars()
  const dryCell = createDryCell()
  group.add(jars.group, dryCell)

  // ---------- switch
  for (const post of POSTS) add(new CylinderGeometry(5, 5.6, 7, 28), metal, post)
  const lever = new Group()
  lever.position.set(POSTS[0][0], SWITCH_AT[1], POSTS[0][2])
  group.add(lever)
  add(new BoxGeometry(5, 1.8, 31), metal, [0, 0, 14], lever)
  add(new SphereGeometry(3.4, 20, 14), solid(colours.ink), [0, 2.4, 27], lever)
  lever.rotation.x = OPEN_ANGLE

  // ---------- bulb
  const bulb = new Group()
  group.add(bulb)
  add(new CylinderGeometry(7, 7, 12, 28), metal, [BULB_AT[0], 3, BULB_AT[2]], bulb)
  const zigzag = [[-4, 9], [-5, 21], [-3, 26], [-1.5, 21], [0, 26], [1.5, 21], [3, 26], [5, 21], [4, 9]] as const
  const thinWire = new CatmullRomCurve3(zigzag.map(([x, y]) => new Vector3(BULB_AT[0] + x, y, BULB_AT[2])), false, 'catmullrom', 0.1)
  const filamentLook = flat(colours.coldBulb)
  add(new TubeGeometry(thinWire, 90, 0.42, 8), filamentLook, [0, 0, 0], bulb)
  const glass = add(new SphereGeometry(15, 36, 26), solid(colours.glass, { transparent: true, opacity: 0.17, roughness: 0.08, depthWrite: false }), LAMP_AT, bulb)
  glass.renderOrder = 3
  const lamp = new PointLight(0xffffff, 0, 0, 0)
  lamp.position.set(...LAMP_AT)
  const lampGlow = glowSprite(glowPicture, 0xffffff, 1)
  lampGlow.position.copy(lamp.position)
  bulb.add(lamp, lampGlow)

  // ---------- table
  const tableLook = solid(colours.table, { roughness: 0.9, transparent: true, depthWrite: false })
  add(new CircleGeometry(230, 64).rotateX(-Math.PI / 2), tableLook, [0, -7.5, -34]).renderOrder = -1

  // ---------- things some stops add
  const createMeter = (at: Point) => {
    const meter = new Group()
    meter.position.set(...at)
    group.add(meter)
    add(new CylinderGeometry(9, 9, 5, 36), solid(colours.cell), [0, 3, 0], meter)
    add(new CylinderGeometry(7, 7, 0.6, 36), flat(colours.background), [0, 5.6, 0], meter)
    return meter
  }
  const meters = METERS.map(createMeter)
  const meterForBulb = createMeter(BULB_AT)
  const beads = many(new SphereGeometry(1.25, 12, 10), flat(0xffffff), BEADS)
  const arrows = many(new ConeGeometry(3.4, 9, 20).rotateX(Math.PI / 2), flat(0xffffff), ARROWS)
  const testers = { minus: add(new SphereGeometry(2, 20, 14), flat(colours.followed)), plus: add(new SphereGeometry(2, 20, 14), flat(colours.followed)) }
  /** Extra electrons crowd the − end. The + end has too few, so it stays empty. */
  const extras = many(new SphereGeometry(1.1, 12, 10), flat(colours.electron), 26)
  for (let i = 0; i < 26; i++) {
    const [angle, reach] = [i * 2.4, 9.6 * Math.sqrt((i + 0.5) / 26)]
    put(extras, i, [ENDS[0][0] + 1.5, ENDS[0][1] + reach * Math.sin(angle), ENDS[0][2] + reach * Math.cos(angle)], 1)
  }

  // ---------- drawing

  /** A bead goes over the lever, and hides where there is nothing to go through. */
  function beadAt(share: number, picture: Picture): { at: Point, shown: boolean } {
    const at = loopAt(share)
    const inSwitch = share > shares.firstPost && share < shares.secondPost
    if (inSwitch) return { at: [at[0], SWITCH_AT[1] + 2.4, at[2]], shown: picture.closed }
    const { test, jars: hasJars } = picture
    // Electrons don't go through the liquid. Its ions carry the current there.
    if (hasJars && (share < shares.minus || share > shares.plus)) return { at, shown: false }
    if (test?.between && at[2] === 0) {
      const clip = testEnd(test.between)
      if (at[0] > clip && at[0] < TEST_TO) return { at: leadAt(at[0], clip), shown: true }
    }
    const inGap = picture.gap !== null && share > shares.pieceFrom && share < shares.pieceTo
    return { at, shown: !inGap }
  }

  function moveBeads(picture: Picture, live: Live) {
    const replaying = live.pushTime < pushMeetsAfter
    const reached = pushReached(live.pushTime)
    for (let i = 0; i < BEADS; i++) {
      const share = (((i / BEADS + live.travelled / LOOP_LENGTH) % 1) + 1) % 1
      const { at, shown } = beadAt(share, picture)
      const feelsPush = !replaying || awayFromSwitch(share) <= reached
      put(beads, i, at, shown ? feelsPush ? 1 : 0.7 : 0)
      beads.setColorAt(i, colour.set(colours.electron).multiplyScalar(feelsPush ? 1 : 0.32))
    }
    beads.instanceMatrix.needsUpdate = true
    beads.instanceColor!.needsUpdate = true
  }

  /** Arrows stand above the wire. Exam arrows point against the electrons' drift. */
  function turnArrows({ arrows: kind }: Picture, forwards: boolean) {
    const withPath = (kind === 'electrons') === forwards
    for (let i = 0; i < ARROWS; i++) {
      const share = (i + 0.5) / ARROWS
      const [x, , z] = loopAt(share)
      const [nextX, , nextZ] = loopAt(share + (withPath ? 0.005 : -0.005))
      const inBattery = share < shares.minus || share > shares.plus
      dummy.position.set(x, 9, z)
      dummy.lookAt(nextX, 9, nextZ)
      dummy.scale.setScalar(inBattery ? 0.0001 : 1)
      dummy.updateMatrix()
      arrows.setMatrixAt(i, dummy.matrix)
      arrows.setColorAt(i, colour.set(kind === 'exam' ? colours.ink : colours.electron))
    }
    dummy.rotation.set(0, 0, 0)
    arrows.instanceMatrix.needsUpdate = true
    arrows.instanceColor!.needsUpdate = true
  }

  /** One electron next to each end. The one that was tested is pushed away or pulled in, at a steady drift. */
  function moveTesters({ view, testedEnd }: Picture, { sinceTest }: Live) {
    const starts: Record<End, number> = { minus: ENDS[0][0] - TEST_NEAR, plus: ENDS[1][0] + TEST_FAR }
    for (const end of ['minus', 'plus'] as const) {
      const moved = testedEnd === end ? Math.min(TEST_FAR - TEST_NEAR, sinceTest * TEST_SPEED) : 0
      testers[end].visible = view === 'battery'
      testers[end].position.set(starts[end] - moved, WIRE_RADIUS + 3, batteryZ)
    }
  }

  return {
    group,

    show(picture: Picture) {
      const { cells: ways, supply: hasSupply, test } = picture
      const isOpen = picture.jars !== null || picture.view === 'cut'
      jars.show(picture)
      dryCell.visible = picture.view === 'cut'
      cells.forEach((cell, i) => {
        cell.visible = !isOpen && !hasSupply && i < ways.length
        cell.rotation.y = ways[i] === -1 ? Math.PI : 0
      })
      link.visible = !isOpen && !hasSupply && ways.length < 2
      supply.visible = hasSupply
      for (const wire of frontWires) wire.visible = !test
      for (const lead of testLeads) lead.visible = test !== null
      testWire.show(picture)
      bulb.visible = !picture.meterForBulb && !picture.noBulb
      meterForBulb.visible = picture.meterForBulb
      piece.visible = !test && picture.gap === null
      plastic.visible = picture.gap === 'plastic'
      beads.visible = picture.seeThrough && picture.view === 'torch'
      arrows.visible = picture.arrows !== null
      extras.visible = picture.view === 'battery'
      if (picture.arrows) turnArrows(picture, ways.reduce<number>((sum, way) => sum + way, 0) >= 0)
      for (const meter of meters) meter.visible = picture.meters
    },

    /** `distance` is how far the camera is. The wire's skin melts away as it comes close. */
    draw(picture: Picture, live: Live, seconds: number, distance: number, calm: boolean) {
      const solidness = smooth(distance, 20, 75)
      const goal = picture.seeThrough ? 0.3 : 1
      copper.opacity = solidness * goal
      copper.depthWrite = copper.opacity > 0.98
      // Its colour tells which metal it is, so it stays easier to see than the wires around it.
      testWire.look.opacity = Math.max(copper.opacity, 0.6 * solidness)
      testWire.look.depthWrite = copper.depthWrite
      tableLook.opacity = solidness
      group.visible = distance > 21

      const angle = picture.closed ? 0 : OPEN_ANGLE
      lever.rotation.x += (angle - lever.rotation.x) * (calm ? 1 : Math.min(1, seconds * 14))
      if (beads.visible) moveBeads(picture, live)
      moveTesters(picture, live)

      const light = forScreen(brightnessOf(live.temperature))
      hotColour(Math.max(900, live.temperature), colour)
      lamp.color.copy(colour)
      lamp.intensity = light * 2.2
      lampGlow.material.color.copy(colour)
      lampGlow.scale.setScalar(1 + light * 74)
      lampGlow.visible = light > 0.01 && distance > 60
      filamentLook.color.set(colours.coldBulb).lerp(colour, Math.min(1, light * 2.5))
    },
  }
}
