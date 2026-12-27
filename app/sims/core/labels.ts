import type { Point } from './types'

export interface Label {
  at: Point
  text: string
  /** Tailwind classes, on top of the shared ones. */
  look: string
}

/** The looks labels have in every lesson. */
export const labelLooks = {
  plain: 'text-muted',
  big: 'text-xl font-semibold text-highlighted',
  number: 'text-[15px] font-semibold bg-default/85 border rounded-md px-1.5 py-0.5',
  /** A pulsing ring around something that can be tapped. It has no text. */
  ring: 'size-7.5 after:absolute after:inset-0 after:rounded-full after:border-3 after:border-warning after:animate-tap-ring motion-reduce:after:animate-none',
} as const

export const above = ([x, y, z]: Point, height: number): Point => [x, y + height, z]
export const between = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]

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
