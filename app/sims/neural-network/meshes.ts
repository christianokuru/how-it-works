import {
  AdditiveBlending, BoxGeometry, BufferGeometry, Color, CustomBlending, DoubleSide, DynamicDrawUsage, Float32BufferAttribute,
  IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicMaterial, OneFactor, PlaneGeometry, ShaderMaterial,
} from 'three'
import type { IUniform, Scene } from 'three'
import { NEURONS, PLACES, placeOfNeuron, WIRES } from './layout'
import * as shaders from './shaders'

/** Bends in each wire. More looks smoother but costs more. */
const WIRE_BITS = 12

type Rgb = [number, number, number]

/** The running total is blue above zero and red below it. */
const TOTAL_COLOURS: Record<'adds' | 'takesAway', { core: Rgb, glow: Rgb }> = {
  adds: { core: [0.561, 0.863, 1], glow: [0.133, 0.533, 0.933] },
  takesAway: { core: [1, 0.416, 0.302], glow: [0.8, 0.165, 0.063] },
}

/** A steady "random" number from 0 to 1 for each thing we draw. */
const seedOf = (index: number) => {
  const value = Math.sin(index * 127.1) * 43758.5453
  return value - Math.floor(value)
}

const fixed = (values: number[], size: number) => new InstancedBufferAttribute(new Float32Array(values), size)

const changing = (count: number, size: number) => {
  const attribute = new InstancedBufferAttribute(new Float32Array(count * size), size)
  attribute.setUsage(DynamicDrawUsage)
  return attribute
}

/** A flat strip. x runs along the wire, y is -1 or 1 across it. */
function ribbon() {
  const corners: number[] = []
  const triangles: number[] = []
  for (let bit = 0; bit <= WIRE_BITS; bit++) {
    corners.push(bit / WIRE_BITS, -1, 0, bit / WIRE_BITS, 1, 0)
    const first = bit * 2
    if (bit < WIRE_BITS) triangles.push(first, first + 1, first + 2, first + 1, first + 3, first + 2)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(corners, 3))
  geometry.setIndex(triangles)
  return geometry
}

/** Draws many copies of one shape in a single go. */
function copies(shape: BufferGeometry, count: number, attributes: Record<string, InstancedBufferAttribute>) {
  const geometry = new InstancedBufferGeometry()
  if (shape.index) geometry.setIndex(shape.index)
  for (const name of ['position', 'normal']) {
    const attribute = shape.getAttribute(name)
    if (attribute) geometry.setAttribute(name, attribute)
  }
  for (const [name, attribute] of Object.entries(attributes)) geometry.setAttribute(name, attribute)
  geometry.instanceCount = count
  return geometry
}

/** Everything in the scene. The caller fills the changing attributes. */
export function createMeshes(scene: Scene, uniforms: Record<string, IUniform>) {
  const wireLook = changing(WIRES.length, 3)
  const wireCorrection = changing(WIRES.length, 1)
  const neuronLook = changing(NEURONS.length, 2)
  const neuronKind = fixed(NEURONS.flatMap(({ layer }, i) => [seedOf(i + 3), layer + 1, 0]), 3)
  const pixelLook = changing(PLACES[0]!.length, 3)
  const neuronPlace = fixed(NEURONS.flatMap(neuron => [...placeOfNeuron(neuron)]), 3)

  const material = (vertexShader: string, fragmentShader: string) =>
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: DoubleSide })

  /** Light adds up where these overlap. */
  const lightMaterial = (vertexShader: string, fragmentShader: string) => {
    const light = material(vertexShader, fragmentShader)
    light.transparent = true
    light.depthWrite = false
    light.blending = CustomBlending
    light.blendSrc = light.blendDst = OneFactor
    return light
  }

  const add = (geometry: BufferGeometry, look: ShaderMaterial | MeshBasicMaterial, order: number) => {
    const mesh = new Mesh(geometry, look)
    mesh.renderOrder = order
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }

  const neuronParts = { aPlace: neuronPlace, aNeuron: neuronKind, aLook: neuronLook }
  add(copies(new BoxGeometry(1, 1, 1), PLACES[0]!.length, { aPlace: fixed(PLACES[0]!.flat(), 3), aLook: pixelLook }), material(shaders.pixelVertex, shaders.pixelFragment), 0)
  add(copies(new IcosahedronGeometry(1, 3), NEURONS.length, neuronParts), material(shaders.neuronVertex, shaders.neuronFragment), 0)
  add(copies(ribbon(), WIRES.length, {
    aStart: fixed(WIRES.flatMap(({ layer, from }) => [...PLACES[layer]![from]!]), 3),
    aEnd: fixed(WIRES.flatMap(({ layer, to }) => [...PLACES[layer + 1]![to]!]), 3),
    aWire: fixed(WIRES.flatMap(({ layer, from }, i) => [seedOf(i), layer, from]), 3),
    aLook: wireLook,
    aCorrection: wireCorrection,
  }), lightMaterial(shaders.wireVertex, shaders.wireFragment), 1)
  add(copies(new PlaneGeometry(2, 2), NEURONS.length, neuronParts), lightMaterial(shaders.haloVertex, shaders.haloFragment), 2)

  // The running total, seen inside the open neuron.
  const totalColour = new Color()
  const total = add(new IcosahedronGeometry(1, 3), new MeshBasicMaterial({ color: totalColour }), 0)
  const glowColour = { value: new Color() }
  const totalGlow = add(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { uColour: glowColour },
    vertexShader: shaders.totalGlowVertex,
    fragmentShader: shaders.totalGlowFragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  }), 3)
  total.visible = totalGlow.visible = false

  const colourTotal = (adds: boolean) => {
    const colours = adds ? TOTAL_COLOURS.adds : TOTAL_COLOURS.takesAway
    ;(total.material as MeshBasicMaterial).color.setRGB(...colours.core)
    glowColour.value.setRGB(...colours.glow)
  }

  return {
    wireLook, wireCorrection, neuronLook, neuronKind, pixelLook, total, totalGlow, colourTotal,
    dispose() {
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        object.material.dispose()
      })
      scene.clear()
    },
  }
}
