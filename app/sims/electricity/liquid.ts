import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Group, InstancedMesh, MathUtils, Mesh, Object3D, Points,
  PointsMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import type { Material, Object3DEventMap, PerspectiveCamera, Scene } from 'three'
import { FIELD_OF_VIEW } from '../core/stage'
import type { Point } from '../core/types'
import { LIQUID_AT } from './layout'
import { colours, flat, solid } from './looks'
import type { Picture } from './picture'
import { COLUMNS, DIP_SECONDS, HALF_DEPTH, HALF_HEIGHT, LAYERS, PLATE_AT, ROWS, siteAt, SIDES } from './plates'
import type { IonKind, Plates, Side } from './plates'

/** three.js leaves the camera's angle out when it sizes points. */
const POINT_SCALE = 1 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2))
const ATOM = 0.47
const ION = 0.24
const MOST_IONS = 90
const MOST_ATOMS = ROWS * COLUMNS * (LAYERS + 2)
/** Electrons that are drawn on a plate at most. */
const MOST_EXTRAS = 60
const WIRE_BEADS = 26
/** A plate waits this far above the liquid. */
const LIFTED = 8
const PLATE_TOP = HALF_HEIGHT + 2

const metalColour: Record<Side, number> = { minus: colours.zinc, plus: colours.copper }
const ionLooks: Record<IonKind, { colour: number, size: number }> = {
  zinc: { colour: colours.zinc, size: 1 },
  copper: { colour: colours.copper, size: 1 },
  sulfate: { colour: colours.sulfate, size: 1.35 },
}

/** "2+" or "2−", to float on an ion. */
function signPicture(text: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const pen = canvas.getContext('2d')!
  pen.font = '600 40px "Instrument Sans", sans-serif'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineWidth = 9
  pen.strokeStyle = '#040608'
  pen.strokeText(text, 32, 34)
  pen.fillStyle = '#eef4f8'
  pen.fillText(text, 32, 34)
  return new CanvasTexture(canvas)
}

/** Two metal plates in their liquids, close enough to see every atom and ion. */
export function createLiquid(scene: Scene, glowPicture: CanvasTexture) {
  const group = new Group()
  group.position.set(...LIQUID_AT)
  scene.add(group)
  const dummy = new Object3D<Object3DEventMap>()
  const toCamera = new Vector3()

  const add = (geometry: BufferGeometry, look: Material, [x, y, z]: Point = [0, 0, 0], to: Object3D = group) => {
    const mesh = new Mesh(geometry, look)
    mesh.position.set(x, y, z)
    to.add(mesh)
    return mesh
  }
  const many = (geometry: BufferGeometry, look: Material, count: number, to: Object3D = group) => {
    const mesh = new InstancedMesh(geometry, look, count)
    mesh.frustumCulled = false
    to.add(mesh)
    return mesh
  }
  const put = (mesh: InstancedMesh, index: number, x: number, y: number, z: number, size: number) => {
    dummy.position.set(x, y, z)
    dummy.scale.setScalar(Math.max(0.0001, size))
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  }

  // ---------- the liquids and what is between them
  const half = PLATE_AT + 2.6
  const water = (color: number, opacity: number, way: number) =>
    add(new BoxGeometry(half, HALF_HEIGHT * 2 + 0.8, HALF_DEPTH * 2 + 1.4), solid(color, { transparent: true, opacity, depthWrite: false }), [way * half / 2, 0, 0])
  const plainWater = water(colours.glass, 0.07, -1)
  const blueWater = water(colours.copperWater, 0.16, 1)
  plainWater.renderOrder = blueWater.renderOrder = 5
  const wallLook = solid(colours.clay, { transparent: true })
  const wall = add(new BoxGeometry(0.3, HALF_HEIGHT * 2 + 1, HALF_DEPTH * 2 + 1.4), wallLook)

  // ---------- the plates, with the electrons they have too many or miss
  const plates = Object.fromEntries(SIDES.map((side) => {
    const plate = new Group()
    group.add(plate)
    const look = solid(metalColour[side], { roughness: 0.4 })
    const way = side === 'minus' ? -1 : 1
    add(new BoxGeometry(LAYERS, PLATE_TOP - HALF_HEIGHT, HALF_DEPTH * 2), look, [way * (PLATE_AT + LAYERS / 2), (PLATE_TOP + HALF_HEIGHT) / 2, 0], plate)
    return [side, {
      group: plate,
      way,
      atoms: many(new SphereGeometry(ATOM, 20, 14), look, MOST_ATOMS, plate),
      extras: many(new SphereGeometry(0.13, 12, 10), flat(colours.electron), MOST_EXTRAS, plate),
      missing: many(new TorusGeometry(0.13, 0.035, 8, 18), flat(colours.ink), MOST_EXTRAS, plate),
      dip: 0,
    }]
  })) as Record<Side, { group: Group, way: number, atoms: InstancedMesh, extras: InstancedMesh, missing: InstancedMesh, dip: number }>

  // ---------- ions
  const ions = Object.fromEntries((Object.keys(ionLooks) as IonKind[]).map((kind) => {
    const { colour, size } = ionLooks[kind]
    return [kind, many(new SphereGeometry(ION * size, 16, 12), solid(colour, { roughness: 0.4 }), MOST_IONS)]
  })) as Record<IonKind, InstancedMesh>
  const spots = (map: CanvasTexture, size: number, look: { color?: number, blending?: typeof AdditiveBlending, depthTest?: boolean } = {}) => {
    const places = new Float32Array(MOST_IONS * 3)
    const points = new Points(new BufferGeometry().setAttribute('position', new BufferAttribute(places, 3)), new PointsMaterial({ map, size: size * POINT_SCALE, transparent: true, depthWrite: false, ...look }))
    points.frustumCulled = false
    points.renderOrder = 6
    group.add(points)
    return { places, points }
  }
  const signs = { plus: spots(signPicture('2+'), 0.6), minus: spots(signPicture('2−'), 0.6) }
  const chosen = spots(glowPicture, 1.6, { color: colours.followedGlow, blending: AdditiveBlending })

  // ---------- the wire over the top
  const wireLook = solid(colours.copper, { transparent: true, opacity: 0.35, depthWrite: false })
  const wirePath = new CatmullRomCurve3([[-6.5, PLATE_TOP], [-6, PLATE_TOP + 1.3], [0, PLATE_TOP + 1.9], [6, PLATE_TOP + 1.3], [6.5, PLATE_TOP]].map(([x, y]) => new Vector3(x, y, 0)))
  const wire = add(new TubeGeometry(wirePath, 60, 0.3, 14), wireLook)
  wire.renderOrder = 4
  const beads = many(new SphereGeometry(0.13, 12, 10), flat(colours.electron), WIRE_BEADS)
  const charger = add(new BoxGeometry(2.6, 1.5, 1.5), solid(colours.cell), [0, PLATE_TOP + 1.9, 0])

  function drawPlate(side: Side, model: Plates) {
    const { way, atoms, extras, missing, group: plate, dip } = plates[side]
    plate.position.y = LIFTED * (1 - dip) ** 2
    let count = 0
    model.heights[side].forEach((height, site) => {
      const { y, z } = siteAt(site)
      const top = model.surfaceAt(side, site)
      for (let below = 0; below < height && count < MOST_ATOMS; below++) {
        // A layer that is sliding out of the picture stays behind the others.
        const x = top + way * below
        if (Math.abs(x) < PLATE_AT + LAYERS + 0.4) put(atoms, count++, x + way * 0.5, y, z, 1)
      }
    })
    atoms.count = count
    atoms.instanceMatrix.needsUpdate = true

    // They sit on the front of the plate, where the camera can count them.
    const charge = model.charge[side]
    for (const [mesh, amount] of [[extras, -charge], [missing, charge]] as const) {
      mesh.count = Math.min(MOST_EXTRAS, Math.max(0, amount))
      for (let i = 0; i < mesh.count; i++) {
        const [across, up] = [(i * 0.618034) % 1, (i * 0.381966 * 1.37 + 0.13) % 1]
        put(mesh, i, way * (PLATE_AT + 0.1 + across * (LAYERS - 0.3)), (up - 0.5) * (HALF_HEIGHT * 2 - 0.5), HALF_DEPTH + 0.15, 1)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }

  function drawIons({ ions: all }: Plates, highlight: IonKind | null, side: Side | null, camera: PerspectiveCamera) {
    // Signs float between their ion and the camera.
    toCamera.copy(camera.position).sub(group.position).normalize().multiplyScalar(0.38)
    const counts: Record<IonKind, number> = { zinc: 0, copper: 0, sulfate: 0 }
    const used = { plus: 0, minus: 0, chosen: 0 }
    for (const ion of all) {
      if (side && ion.side !== side) continue
      const count = counts[ion.kind]
      if (count >= MOST_IONS) continue
      put(ions[ion.kind], count, ion.x, ion.y, ion.z, ion.size)
      counts[ion.kind]++
      const sign = ion.kind === 'sulfate' ? 'minus' : 'plus'
      if (used[sign] < MOST_IONS) signs[sign].places.set([ion.x + toCamera.x, ion.y + toCamera.y, ion.z + toCamera.z], used[sign]++ * 3)
      if (ion.kind === highlight) chosen.places.set([ion.x, ion.y, ion.z], used.chosen++ * 3)
    }
    for (const kind of Object.keys(counts) as IonKind[]) {
      ions[kind].count = counts[kind]
      ions[kind].instanceMatrix.needsUpdate = true
    }
    for (const [spot, count] of [[signs.plus, used.plus], [signs.minus, used.minus], [chosen, used.chosen]] as const) {
      spot.points.geometry.setDrawRange(0, count)
      spot.points.geometry.attributes.position!.needsUpdate = true
    }
  }

  function drawWire(model: Plates) {
    const at = new Vector3()
    for (let i = 0; i < WIRE_BEADS; i++) {
      // Every electron that the model moves pushes the whole row one place on.
      const share = (((i + model.throughWire) / WIRE_BEADS) % 1 + 1) % 1
      wirePath.getPointAt(share, at)
      put(beads, i, at.x, at.y, at.z, 1)
    }
    beads.instanceMatrix.needsUpdate = true
  }

  return {
    group,
    draw({ liquid }: Picture, camera: PerspectiveCamera, seconds: number, calm: boolean) {
      if (!liquid) return
      const { plates: model, only, dipped, wired, charging, open, highlight, copperLeft } = liquid
      for (const side of SIDES) {
        const plate = plates[side]
        plate.group.visible = !only || only === side
        const goal = dipped[side] ? 1 : 0
        const step = calm ? 1 : seconds / DIP_SECONDS
        plate.dip += Math.max(-step, Math.min(step, goal - plate.dip))
        if (plate.group.visible) drawPlate(side, model)
      }
      plainWater.visible = only !== 'plus'
      blueWater.visible = only !== 'minus'
      ;(blueWater.material).opacity = 0.05 + 0.11 * copperLeft
      wall.visible = !only
      wallLook.color.set(open ? colours.clay : colours.glass)
      wallLook.opacity = open ? 0.85 : 0.45
      wire.visible = beads.visible = wired && !only
      charger.visible = charging && wired && !only
      drawIons(model, highlight, only, camera)
      if (wire.visible) drawWire(model)
    },
  }
}
