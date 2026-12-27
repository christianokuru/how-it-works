import type { Point } from './types'

export interface Label {
  at: Point
  text: string
  /** Tailwind classes, on top of the shared ones. */
  look: string
}

const SHARED_LOOK = 'pointer-events-none absolute top-0 left-0 whitespace-nowrap text-sm text-shadow-label'

/** Small pieces of text that follow points in the 3D scene. */
export function createLabels(host: HTMLElement) {
  const elements: HTMLSpanElement[] = []
  let labels: readonly Label[] = []

  const elementFor = (index: number) => {
    const existing = elements[index]
    if (existing) return existing
    const created = document.createElement('span')
    host.append(created)
    elements.push(created)
    return created
  }

  return {
    set(next: readonly Label[]) {
      labels = next
      next.forEach(({ text, look }, index) => {
        const element = elementFor(index)
        element.className = `${SHARED_LOOK} ${look}`
        element.textContent = text
        element.hidden = false
      })
      for (const extra of elements.slice(next.length)) extra.hidden = true
    },

    /** Keeps every label over its point, and inside the picture. */
    place(project: (point: Point) => { x: number, y: number }, width: number, height: number) {
      labels.forEach(({ at }, index) => {
        const element = elements[index]!
        const { x, y } = project(at)
        const left = Math.max(3, Math.min(width - element.offsetWidth - 3, x - element.offsetWidth / 2))
        const top = Math.max(2, Math.min(height - 26, y - 12))
        element.style.transform = `translate(${left}px, ${top}px)`
      })
    },

    dispose() {
      for (const element of elements) element.remove()
    },
  }
}
