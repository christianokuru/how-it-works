import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, Group, Mesh, PlaneGeometry, RingGeometry, TubeGeometry, Vector3 } from 'three'
import type { BufferGeometry, Material, Object3D } from 'three'
import { solid } from '../core/looks'
import type { Point } from '../core/types'
import { copperGrown, zincLeft } from './cell'
import { BATTERY_AT, DRY_LAYERS, ENDS, jarsAt, JAR_PLATE, JAR_TOP } from './layout'
import { colours, plateColours } from './looks'
import type { Picture } from './picture'

const [, , Z] = BATTERY_AT
const [WIDE, HIGH, DEEP] = [23, 24, 17]
const FLOOR = -7
/** Drawn much thicker than the real 1 mm, so it can be seen getting thinner. */
const PLATE_THICK = 2.6
const LEAD = 1.1
/** Grams of a new copper plate as thick as the zinc one. */
const COPPER_GRAMS = 89.6

const addTo = (group: Object3D, geometry: BufferGeometry, look: Material, [x, y, z]: Point = [0, 0, 0]) => {
  const mesh = new Mesh(geometry, look)
  mesh.position.set(x, y, z)
  group.add(mesh)
  return mesh
}

/** Rows of one, two and three open cells in glass, in the place of the battery. */
export function createJars() {
  const group = new Group()
  const glass = solid(colours.glass, { transparent: true, opacity: 0.13, roughness: 0.08, depthWrite: false })
  const plain = solid(colours.glass, { transparent: true, opacity: 0.16, depthWrite: false })
  const blue = solid(colours.copperWater, { transparent: true, depthWrite: false })
  const clay = solid(colours.clay)
  const metal = solid(colours.metal, { roughness: 0.3, metalness: 0.3 })
  const plateLooks = { minus: solid(0xffffff, { roughness: 0.4, metalness: 0.2 }), plus: solid(0xffffff, { roughness: 0.4, metalness: 0.2 }) }
  const plates: Record<'minus' | 'plus', Mesh[]> = { minus: [], plus: [] }

  /** A lead goes up over the edge of the glass, from one place to another. */
  const lead = (row: Group, points: readonly Point[]) =>
    addTo(row, new TubeGeometry(new CatmullRomCurve3(points.map(point => new Vector3(...point)), false, 'catmullrom', 0.3), 24, LEAD, 10), metal)

  function addJar(row: Group, x: number) {
    const middle = FLOOR + HIGH / 2
    addTo(row, new BoxGeometry(WIDE, HIGH, DEEP), glass, [x, middle, Z]).renderOrder = 4
    const half = WIDE / 2 - 1
    for (const [look, way] of [[plain, -1], [blue, 1]] as const) {
      addTo(row, new BoxGeometry(half, HIGH - 5, DEEP - 1), look, [x + way * (half / 2 + 0.6), middle - 2, Z]).renderOrder = 3
    }
    addTo(row, new BoxGeometry(1.2, HIGH - 3, DEEP - 0.6), clay, [x, middle - 1, Z])
    for (const [side, way] of [['minus', -1], ['plus', 1]] as const) {
      plates[side].push(addTo(row, new BoxGeometry(PLATE_THICK, JAR_TOP - FLOOR - 1, DEEP - 5), plateLooks[side], [x + way * JAR_PLATE, (JAR_TOP + FLOOR + 1) / 2, Z]))
    }
  }

  const rows = [1, 2, 3].map((count) => {
    const row = new Group()
    group.add(row)
    const places = jarsAt(count)
    for (const x of places) addJar(row, x)
    const [first, last] = [places[0]! - JAR_PLATE, places.at(-1)! + JAR_PLATE]
    lead(row, [[ENDS[0][0], 4, Z], [Math.max(ENDS[0][0], first - 9), JAR_TOP - 4, Z], [first, JAR_TOP, Z]])
    lead(row, [[last, JAR_TOP, Z], [Math.min(ENDS[1][0], last + 9), JAR_TOP - 4, Z], [ENDS[1][0], 4, Z]])
    places.slice(1).forEach((x, i) => lead(row, [[places[i]! + JAR_PLATE, JAR_TOP, Z], [x - JAR_PLATE, JAR_TOP, Z]]))
    return row
  })

  return {
    group,
    show({ jars }: Picture) {
      group.visible = jars !== null
      if (!jars) return
      rows.forEach((row, i) => row.visible = i + 1 === jars.count)
      plateLooks.minus.color.set(plateColours[jars.plates[0]])
      plateLooks.plus.color.set(plateColours[jars.plates[1]])
      for (const plate of plates.minus) plate.scale.x = zincLeft(jars.spent) / zincLeft(0)
      for (const plate of plates.plus) plate.scale.x = 1 + copperGrown(jars.spent) / COPPER_GRAMS
      // Copper ions are what makes the water blue. The other metals' water is drawn clear.
      blue.opacity = jars.plates[1] === 'copper' ? 0.12 + 0.4 * (1 - jars.spent) : 0.16
      blue.color.set(jars.plates[1] === 'copper' && jars.spent < 1 ? colours.copperWater : colours.glass)
    },
  }
}

// ---------- a torch cell, cut open

const LONG = 37
/** Between the end of the rod and the bottom of the can. */
const ROD_GAP = 6
/** The piece that is cut out faces the camera, a little from above. */
const CUT_SIZE = Math.PI * 0.62
const CUT_FROM = -Math.PI * 0.22 - CUT_SIZE / 2

/** Zinc outside, carbon in the middle, and the black mix between them. It lies on its side with the + end to the right. */
export function createDryCell() {
  const group = new Group()
  const inner = new Group()
  inner.rotation.z = -Math.PI / 2
  group.position.set(...BATTERY_AT)
  group.add(inner)

  function addLayer(from: number, to: number, length: number, color: number) {
    const look = solid(color, { side: DoubleSide, roughness: 0.75 })
    const kept = Math.PI * 2 - CUT_SIZE
    addTo(inner, new CylinderGeometry(to, to, length, 48, 1, true, CUT_FROM + CUT_SIZE, kept), look)
    for (const end of [-1, 1]) {
      const ring = addTo(inner, new RingGeometry(from, to, 48, 1, Math.PI / 2 - CUT_FROM - 2 * Math.PI, kept), look, [0, end * length / 2, 0])
      ring.rotation.x = Math.PI / 2
    }
    for (const angle of [CUT_FROM, CUT_FROM + CUT_SIZE]) {
      const middle = (from + to) / 2
      const face = addTo(inner, new PlaneGeometry(to - from, length), look, [Math.sin(angle) * middle, 0, Math.cos(angle) * middle])
      face.rotation.y = angle - Math.PI / 2
    }
  }
  const { rod, mix, paste, can } = DRY_LAYERS
  addLayer(paste, can, LONG, colours.zinc)
  addLayer(mix, paste, LONG - 1, colours.paste)
  addLayer(rod, mix, LONG - 5, colours.blackMix)
  // The can has a closed bottom. The rod stops before it, or the cell would be joined to itself.
  addTo(inner, new CylinderGeometry(can, can, 1.2, 48), solid(colours.zinc), [0, -LONG / 2 - 0.6, 0])
  addTo(inner, new CylinderGeometry(rod, rod, LONG - ROD_GAP, 24), solid(colours.carbon, { roughness: 0.6 }), [0, ROD_GAP / 2, 0])
  const metal = solid(colours.metal, { roughness: 0.3, metalness: 0.3 })
  addTo(inner, new CylinderGeometry(3.4, 3.4, 3, 24), metal, [0, LONG / 2 + 1.5, 0])
  for (const way of [-1, 1]) addTo(group, new CylinderGeometry(1.6, 1.6, 26, 12).rotateZ(Math.PI / 2), metal, [way * 32, -1, 0])
  return group
}
