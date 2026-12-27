/** Calls `onFrame` for every frame, and rests while nobody can see the element. The gap is given in seconds. */
export function createFrames(element: HTMLElement, onFrame: (seconds: number, now: number) => void) {
  let frame = 0
  let last = 0
  const next = (now: number) => {
    const seconds = Math.min(0.1, (now - (last || now)) / 1000)
    last = now
    onFrame(seconds, now)
    frame = requestAnimationFrame(next)
  }

  let onScreen = true
  const restOrRun = () => {
    const shouldRun = onScreen && !document.hidden
    if (shouldRun && !frame) {
      last = 0
      frame = requestAnimationFrame(next)
    }
    else if (!shouldRun) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  const watching = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true
    restOrRun()
  })

  return {
    start() {
      watching.observe(element)
      document.addEventListener('visibilitychange', restOrRun)
      restOrRun()
    },
    stop() {
      cancelAnimationFrame(frame)
      watching.disconnect()
      document.removeEventListener('visibilitychange', restOrRun)
    },
  }
}
