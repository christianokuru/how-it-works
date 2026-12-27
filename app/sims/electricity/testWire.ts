import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, Mesh, TubeGeometry, Vector3 } from 'three'
import type { MeshStandardMaterial } from 'three'
import { flat, solid } from '../core/looks'
import type { Point } from '../core/types'
import { WIRE_RADIUS } from './crowd'
import { TEST_FROM, TEST_METRES, TEST_TO, testEnd } from './layout'
import { colours, metalColours } from './looks'
import type { Picture } from './picture'

/** The biggest area we test is drawn as thick as the copper around it. */
const BIGGEST_AREA = 0.22e-6
const LEAD_HEIGHT = 16
const LEAD_BITS = 24
const TICKS = 21

export const testRadius = (area: number) => WIRE_RADIUS * Math.sqrt(area / BIGGEST_AREA)

/** A loose lead goes from the clip to the far end, over the part of the wire that isn't tested. */
export function leadAt(x: number, clip: number): Point {
  const share = (x - clip) / (TEST_TO - clip)
  return [x, WIRE_RADIUS + LEAD_HEIGHT * Math.sin(Math.PI * share), 0]
}

/** The wire being tested, with a ruler under it and a gold clip that slides along it. */
export function createTestWire(copper: MeshStandardMaterial) {
  const group = new Group()
  const look = solid(0xffffff, { roughness: 0.34, metalness: 0.25, transparent: true })
  const wire = new Mesh(new CylinderGeometry(1, 1, TEST_TO - TEST_FROM, 24).rotateZ(Math.PI / 2), look)
  wire.position.x = (TEST_FROM + TEST_TO) / 2
  wire.renderOrder = 2

  const bench = new Group()
  const ruler = new Mesh(new BoxGeometry(TEST_TO - TEST_FROM + 6, 1, 9), solid(colours.ruler))
  ruler.position.set(wire.position.x, -5.5, 9)
  bench.add(ruler)
  for (let i = 0; i < TICKS; i++) {
    const isWhole = i % 10 === 0
    const tick = new Mesh(new BoxGeometry(0.5, 0.2, isWhole ? 6 : 3), flat(colours.background))
    tick.position.set(TEST_FROM + (TEST_TO - TEST_FROM) * i / (TICKS - 1), -4.9, isWhole ? 7.5 : 6)
    bench.add(tick)
  }
  const createClip = () => {
    const clip = new Mesh(new BoxGeometry(3.4, 9, 8), solid(colours.followed))
    bench.add(clip)
    return clip
  }
  createClip().position.set(TEST_FROM, 0, 0)
  const clip = createClip()
  const lead = new Mesh<BufferGeometry, MeshStandardMaterial>(new BufferGeometry(), copper)
  lead.renderOrder = 2
  bench.add(lead)
  group.add(wire, bench)

  return {
    group,
    look,
    show({ test }: Picture) {
      group.visible = test !== null
      if (!test) return
      look.color.set(metalColours[test.metal].wire)
      const radius = testRadius(test.area)
      wire.scale.set(1, radius, radius)
      bench.visible = test.between !== null
      if (test.between === null) return
      const x = testEnd(test.between)
      clip.position.set(x, 0, 0)
      lead.visible = test.between < TEST_METRES - 0.01
      if (!lead.visible) return
      const points = Array.from({ length: LEAD_BITS + 1 }, (_, bit) => new Vector3(...leadAt(x + (TEST_TO - x) * bit / LEAD_BITS, x)))
      lead.geometry.dispose()
      lead.geometry = new TubeGeometry(new CatmullRomCurve3(points), LEAD_BITS * 2, 1.6, 10)
    },
  }
}
