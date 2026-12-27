export interface GestureHandlers {
  /** One finger or the mouse moved, in pixels. */
  onDrag: (right: number, down: number) => void
  /** Below 1 means closer, above 1 means further away. */
  onZoom: (factor: number) => void
  onTap: (x: number, y: number) => void
}

/** A finger always wobbles a little, so this much movement still counts as a tap. */
const TAP_WOBBLE = 8

/** Turns touches, mouse and wheel on one element into drag, zoom and tap. Returns a function that stops listening. */
export function listenToGestures(element: HTMLElement, { onDrag, onZoom, onTap }: GestureHandlers): () => void {
  const pointers = new Map<number, { x: number, y: number }>()
  const stopper = new AbortController()
  const options = { signal: stopper.signal }
  let travelled = 0
  let lastSpread = 0

  element.addEventListener('pointerdown', (event) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    element.setPointerCapture(event.pointerId)
    lastSpread = 0
    travelled = pointers.size === 1 ? 0 : Infinity
  }, options)

  element.addEventListener('pointermove', (event) => {
    const before = pointers.get(event.pointerId)
    if (!before) return
    const right = event.clientX - before.x
    const down = event.clientY - before.y
    travelled += Math.abs(right) + Math.abs(down)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.size === 1 && travelled > TAP_WOBBLE) onDrag(right, down)
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()] as [{ x: number, y: number }, { x: number, y: number }]
      const spread = Math.hypot(a.x - b.x, a.y - b.y)
      if (lastSpread) onZoom(lastSpread / spread)
      lastSpread = spread
    }
  }, options)

  const release = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    lastSpread = 0
  }
  element.addEventListener('pointerup', (event) => {
    const tapped = pointers.size === 1 && travelled <= TAP_WOBBLE
    release(event)
    if (!tapped) return
    const box = element.getBoundingClientRect()
    onTap(event.clientX - box.left, event.clientY - box.top)
  }, options)
  element.addEventListener('pointercancel', release, options)

  element.addEventListener('wheel', (event) => {
    event.preventDefault()
    onZoom(Math.exp(event.deltaY * 0.0012))
  }, { ...options, passive: false })

  return () => stopper.abort()
}
