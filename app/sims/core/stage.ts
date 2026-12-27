import { Color, ColorManagement, LinearSRGBColorSpace, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { BufferGeometry, Material, Object3D, Texture } from 'three'
import { createFrames } from './frames'

export type Stage = ReturnType<typeof createStage>

export const FIELD_OF_VIEW = 32

/** Frames slower than this are a sign that the device is struggling. */
const SLOW_FRAME = 0.036
const SLOW_FRAMES_ALLOWED = 45

/** Gives back the memory of everything that was drawn. */
function emptyScene(scene: Scene) {
  scene.traverse((object: Object3D & { geometry?: BufferGeometry, material?: Material & { map?: Texture | null } }) => {
    object.geometry?.dispose()
    object.material?.map?.dispose()
    object.material?.dispose()
  })
  scene.clear()
}

/**
 * The canvas and its frame loop. It fits its host, rests while nobody can see it,
 * and lowers the resolution when the device can't keep up.
 * The background is the background colour of the host. Throws if the browser has no WebGL.
 */
export function createStage(host: HTMLElement, onFrame: (seconds: number, now: number) => void) {
  // The colours in our shaders are already the exact colours we want on screen.
  ColorManagement.enabled = false
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  const scene = new Scene()
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 200)
  let resolution = Math.min(devicePixelRatio || 1, 2)
  renderer.setPixelRatio(resolution)
  renderer.setClearColor(new Color(getComputedStyle(host).backgroundColor))
  host.append(renderer.domElement)

  const size = { width: 1, height: 1 }
  const fit = () => {
    if (!host.clientWidth || !host.clientHeight) return
    size.width = host.clientWidth
    size.height = host.clientHeight
    renderer.setSize(size.width, size.height)
    camera.aspect = size.width / size.height
    camera.updateProjectionMatrix()
  }

  let slowFrames = 0
  const watchSpeed = (seconds: number) => {
    // A very long gap means the tab was busy or away, not that drawing is slow.
    const slow = seconds > SLOW_FRAME && seconds < 0.1
    slowFrames = slow ? slowFrames + 1 : Math.max(0, slowFrames - 2)
    if (slowFrames <= SLOW_FRAMES_ALLOWED || resolution <= 1) return
    resolution = Math.max(1, resolution * 0.75)
    renderer.setPixelRatio(resolution)
    slowFrames = 0
  }

  const frames = createFrames(host, (seconds, now) => {
    watchSpeed(seconds)
    onFrame(seconds, now)
    renderer.render(scene, camera)
  })

  const resizing = new ResizeObserver(fit)

  return {
    scene,
    camera,
    size,
    start() {
      fit()
      resizing.observe(host)
      frames.start()
    },
    dispose() {
      frames.stop()
      resizing.disconnect()
      emptyScene(scene)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
