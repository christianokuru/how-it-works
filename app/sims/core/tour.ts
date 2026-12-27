import { computed, ref } from 'vue'

/** What a stop has in every lesson. A lesson adds what its own picture and panels need. */
export interface BaseStop<Lab> {
  title: string
  text: (lab: Lab) => string
  /** Words on the button that leads to the next stop. */
  next?: string
  why?: (lab: Lab) => { question: string, answer: string }
  /** Tells the visitor what to tap. */
  tip?: string
  /** Pulls the eye to something that can be tapped. */
  ring?: boolean
}

/** The stops of a lesson, and its parts by the stop each one starts at. */
export interface Route<Stop> {
  stops: readonly Stop[]
  parts: readonly { from: number, title: string }[]
}

export const partAt = ({ parts }: Route<unknown>, stop: number) => parts.findLast(part => part.from <= stop)!

export interface TourHooks<Stop> {
  /** Puts everything back the way this stop needs it, and leaves Explore. */
  show: (stop: Stop) => void
  /** The visitor stopped to read a "Why?", so nothing should play by itself. */
  pause?: () => void
}

/** The guided lesson: which stop we are at, and whether its "Why?" is open. */
export function createTour<Lab, Stop extends BaseStop<Lab>>(lab: Lab, route: Route<Stop>, { show, pause }: TourHooks<Stop>) {
  const { stops } = route
  const index = ref(0)
  const asking = ref(false)
  /** Something can be tapped here, and the visitor hasn't done it yet. */
  const hinting = ref(false)
  const stop = computed(() => stops[index.value]!)

  return {
    index, asking, hinting, stop,
    steps: stops.length,
    isLast: computed(() => index.value === stops.length - 1),
    part: computed(() => partAt(route, index.value).title),
    words: computed(() => {
      if (!asking.value || !stop.value.why) return { title: stop.value.title, text: stop.value.text(lab) }
      const { question, answer } = stop.value.why(lab)
      return { title: question, text: answer }
    }),

    visit(next: number) {
      index.value = Math.max(0, Math.min(stops.length - 1, next))
      asking.value = false
      hinting.value = Boolean(stop.value.tip || stop.value.ring)
      show(stop.value)
    },

    toggleWhy() {
      asking.value = !asking.value
      pause?.()
    },

    tapped() {
      hinting.value = false
    },
  }
}

/** The tour of any lesson, whatever its lab and stops look like. */
export type Tour = ReturnType<typeof createTour<never, BaseStop<never>>>
