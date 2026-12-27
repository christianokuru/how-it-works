import { Color, ColorManagement, LinearSRGBColorSpace, PerspectiveCamera, Scene, WebGLRenderer } from 'three'

export type Stage = ReturnType<typeof createStage>

export const FIELD_OF_VIEW = 32

/** Frames slower than this are a sign that the device is struggling. */
const SLOW_FRAME = 0.036
const SLOW_FRAMES_ALLOWED = 45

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

  let frame = 0
  let last = 0
  const draw = (now: number) => {
    const seconds = Math.min(0.1, (now - (last || now)) / 1000)
    last = now
    watchSpeed(seconds)
    onFrame(seconds, now)
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }

  let onScreen = true
  const restOrDraw = () => {
    const shouldDraw = onScreen && !document.hidden
    if (shouldDraw && !frame) {
      last = 0
      frame = requestAnimationFrame(draw)
    }
    else if (!shouldDraw) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  const resizing = new ResizeObserver(fit)
  const watching = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true
    restOrDraw()
  })

  return {
    scene,
    camera,
    size,
    start() {
      fit()
      resizing.observe(host)
      watching.observe(host)
      document.addEventListener('visibilitychange', restOrDraw)
      restOrDraw()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resizing.disconnect()
      watching.disconnect()
      document.removeEventListener('visibilitychange', restOrDraw)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
