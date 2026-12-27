import { CatmullRomCurve3, CircleGeometry, ConeGeometry, CylinderGeometry, Group, Matrix4, Mesh, Quaternion, TorusGeometry, TubeGeometry, Vector3, BoxGeometry } from 'three'
import type { Object3D, Scene } from 'three'
import { createBuilder } from '../core/builder'
import { flat, solid } from '../core/looks'
import { cutInto, fieldAt, followLine, isInside, MAGNET } from './field'
import type { Bar, Vector } from './field'
import { colours, createBar, createNeedleShape, nailColours, needleLook } from './looks'
import type { Letters } from './looks'
import { NAIL } from './nail'
import type { Live, Picture } from './picture'
import { walkedTo } from './table'

/** The picture is in millimetres. */
const MM = 1000
export const LONG = MAGNET.length * MM
const SIDE = MAGNET.side * MM
/** The middle of every magnet is this high above the table. */
export const HEIGHT = SIDE / 2
export const NAIL_LENGTH = NAIL.length * MM
/** Drawn a little thicker than it is, so it can be seen on a phone. */
const NAIL_RADIUS = NAIL.radius * MM * 1.35
const MOST_PIECES = 4
const GRID = { across: 12, down: 9, step: 12.5 } as const
const NEEDLE = 10
/** Lines start on both sides of every north end, this far from its middle. */
const LINE_STARTS = [0.1, 0.35, 0.62, 0.88]
const RIGHT = new Vector3(1, 0, 0)
/** The longest force arrow. */
const ARROW = 30
/** The pull's arrow floats above the magnet, so it can't hide it. */
const ARROW_HEIGHT = SIDE + 6
const TURN_SECONDS = 0.6

/** A magnet and a nail on a table, compasses, and lines through the space around them. */
export function createTableTop(scene: Scene, letters: Letters) {
  const group = new Group()
  scene.add(group)
  const { add, many } = createBuilder(group)
  add(new CircleGeometry(170, 64).rotateX(-Math.PI / 2), solid(colours.table, { roughness: 0.95 }), [0, -0.1, 0])

  // ---------- magnets
  const makeBar = () => {
    const made = createBar(letters, SIDE)
    made.bar.position.y = HEIGHT
    group.add(made.bar)
    return made
  }
  const sliding = makeBar()
  const second = makeBar()
  const cut = Array.from({ length: MOST_PIECES }, makeBar)
  const rails = [-1, 1].map(way => add(new BoxGeometry(210, 3, 1.6), solid(colours.outline), [10, 1.5, way * (SIDE / 2 + 1.4)]))

  // ---------- the nail. Its place is its near end
  const nail = new Group()
  nail.position.y = NAIL_RADIUS + 1.6
  group.add(nail)
  const nailLook = solid(nailColours.iron, { roughness: 0.3, metalness: 0.35 })
  const lying = (from: number, to: number, length: number) => new CylinderGeometry(to, from, length, 24).rotateZ(-Math.PI / 2)
  add(lying(0.3, NAIL_RADIUS, 5), nailLook, [2.5, 0, 0], nail)
  add(lying(NAIL_RADIUS, NAIL_RADIUS, NAIL_LENGTH - 6.4), nailLook, [5 + (NAIL_LENGTH - 6.4) / 2, 0, 0], nail)
  add(lying(NAIL_RADIUS * 2.2, NAIL_RADIUS * 2.2, 1.4), nailLook, [NAIL_LENGTH - 0.7, 0, 0], nail)

  // ---------- forces on its two ends
  const makeArrow = (way: 1 | -1) => {
    const arrow = new Group()
    group.add(arrow)
    const shaft = add(new CylinderGeometry(0.9, 0.9, 1, 14).rotateZ(Math.PI / 2).translate(0.5, 0, 0), flat(colours.gold), undefined, arrow)
    const tip = add(new ConeGeometry(2.4, 5, 18).rotateZ(-Math.PI / 2).translate(2.5, 0, 0), flat(colours.gold), undefined, arrow)
    arrow.rotation.y = way === 1 ? 0 : Math.PI
    return { arrow, show(length: number) {
      const size = Math.min(1, length / 6)
      tip.scale.setScalar(size)
      shaft.scale.set(Math.max(0.01, length - 5 * size), size, size)
      tip.position.x = Math.max(0.01, length - 5 * size)
    } }
  }
  const pullArrow = makeArrow(-1)
  const pushArrow = makeArrow(1)

  // ---------- compasses
  const MOST = (GRID.across + 1) * (GRID.down + 1)
  const dishes = many(new CylinderGeometry(5.6, 5.6, 0.8, 26), solid(colours.dish), MOST)
  const needles = many(createNeedleShape(0.13), needleLook(), MOST)
  const walker = new Group()
  group.add(walker)
  add(new CylinderGeometry(8.6, 8.6, 1.4, 40), solid(colours.dish), undefined, walker)
  add(new TorusGeometry(8.6, 0.55, 10, 44).rotateX(Math.PI / 2), flat(colours.gold), [0, 0.7, 0], walker)
  const walkerNeedle = add(createNeedleShape(0.12), needleLook(), [0, 2.2, 0], walker)
  walkerNeedle.scale.setScalar(15)

  /** Turns x towards the way the field goes along the table. */
  const along = ([x, , z]: Vector) => new Quaternion().setFromUnitVectors(RIGHT, new Vector3(x, 0, z).normalize())

  function showCompasses(bars: readonly Bar[]) {
    let count = 0
    const matrix = new Matrix4()
    for (let i = 0; i <= GRID.across; i++) {
      for (let j = 0; j <= GRID.down; j++) {
        const [x, z] = [(i - GRID.across / 2) * GRID.step, (j - GRID.down / 2) * GRID.step]
        // A compass can't stand where a magnet is.
        const near = [-6, 0, 6].some(dx => [-5, 0, 5].some(dz => isInside(bars, [(x + dx) / MM, 0, (z + dz) / MM])))
        if (near) continue
        dishes.setMatrixAt(count, matrix.makeTranslation(x, HEIGHT - 2, z))
        needles.setMatrixAt(count++, matrix.compose(new Vector3(x, HEIGHT, z), along(fieldAt(bars, [x / MM, 0, z / MM])), new Vector3(NEEDLE, NEEDLE, NEEDLE)))
      }
    }
    dishes.count = needles.count = count
    dishes.instanceMatrix.needsUpdate = needles.instanceMatrix.needsUpdate = true
  }

  // ---------- lines. They are worked out again only when the magnets change
  const lines = new Group()
  group.add(lines)
  const lineLook = flat(colours.ink, { transparent: true, opacity: 0.55 })
  const emptyLines = () => {
    lines.traverse(object => object instanceof Mesh && object.geometry.dispose())
    lines.clear()
  }
  function showLines(bars: readonly Bar[]) {
    emptyLines()
    const starts = LINE_STARTS.flatMap(start => [start, -start]).map(share => share * MAGNET.side / 2)
    for (const { from, to } of bars) {
      const out = starts.map(z => followLine(bars, [to + 0.0003, 0, z]))
      // Lines that come in from outside the picture. The others were already drawn from their north end.
      const back = starts.map(z => followLine(bars, [from - 0.0003, 0, z], -1)).filter(line => !isInside(bars, line.at(-1)!)).map(line => line.reverse())
      for (const whole of [...out, ...back]) {
        const line = whole.filter((_, i) => i % 5 === 0)
        if (line.length < 3) continue
        const path = new CatmullRomCurve3(line.map(([x, , z]) => new Vector3(x * MM, HEIGHT, z * MM)))
        add(new TubeGeometry(path, Math.min(160, line.length * 2), 0.32, 6), lineLook, undefined, lines)
        const middle = add(new ConeGeometry(1.5, 4.4, 12).rotateZ(-Math.PI / 2), lineLook, path.getPointAt(0.5).toArray(), lines)
        middle.quaternion.setFromUnitVectors(RIGHT, path.getTangentAt(0.5))
      }
    }
  }

  let shown: readonly Bar[] | null = null
  let turning = 0
  let lastWay = 1
  const visible = (objects: readonly Object3D[], now: boolean) => objects.forEach(object => object.visible = now)

  return {
    group,
    /** What stays the same until the visitor changes something. */
    show({ bars, way, body, forces, compasses }: Picture) {
      sliding.bar.visible = !bars
      visible(cut.map(({ bar }) => bar), false)
      bars?.forEach(({ from, to }, i) => {
        cut[i]!.bar.visible = true
        cut[i]!.bar.position.x = (from + to) / 2 * MM
        cut[i]!.shape((to - from) * MM, 1)
      })
      sliding.shape(LONG, way)
      if (way !== lastWay) turning = 1
      lastWay = way
      second.bar.visible = body?.kind === 'magnet'
      if (body?.kind === 'magnet') second.shape(LONG, (body.same ? -way : way) as 1 | -1)
      visible(rails, body?.kind === 'magnet')
      nail.visible = body?.kind === 'nail'
      if (body?.kind === 'nail') nailLook.color.set(nailColours[body.metal])

      visible([pullArrow.arrow, pushArrow.arrow], Boolean(forces))
      if (forces) {
        // The longer one always has the same length, so the eye compares the two.
        pullArrow.show(ARROW)
        pushArrow.show(ARROW * forces.push / forces.pull)
      }
      visible([dishes, needles], compasses === 'many')
      visible([lines], compasses === 'lines')
      visible([walker], compasses === 'one')
      if (bars && bars !== shown) {
        showCompasses(bars)
        showLines(bars)
      }
      if (bars) shown = bars
    },

    draw(live: Live, seconds: number, calm: boolean) {
      turning = calm ? 0 : Math.max(0, turning - seconds / TURN_SECONDS)
      sliding.bar.rotation.y = Math.PI * turning ** 2
      sliding.bar.position.x = live.magnet - LONG / 2
      second.bar.position.x = live.thing + LONG / 2
      nail.position.x = live.thing
      pullArrow.arrow.position.set(live.thing + 1, ARROW_HEIGHT, 0)
      pushArrow.arrow.position.set(live.thing + NAIL_LENGTH + 1.5, nail.position.y, 0)
      if (walker.visible) {
        const place = walkedTo(live.walked)
        walker.position.set(place[0] * MM, HEIGHT - 2, place[2] * MM)
        walkerNeedle.quaternion.copy(along(fieldAt(cutInto(1, 0), place)))
      }
    },
  }
}
