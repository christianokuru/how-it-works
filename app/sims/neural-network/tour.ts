import { computed, ref } from 'vue'
import type { Lab } from './lab'
import { partOf, stops } from './stops'

/** The guided lesson: which stop we are at, and whether its "Why?" is open. */
export function createTour(lab: Lab, calm: boolean) {
  const index = ref(0)
  const asking = ref(false)
  /** Something can be tapped here, and the visitor hasn't done it yet. */
  const hinting = ref(false)
  const stop = computed(() => stops[index.value]!)

  return {
    index, asking, hinting, stop,
    isLast: computed(() => index.value === stops.length - 1),
    part: computed(() => partOf(index.value).title),
    words: computed(() => {
      if (!asking.value || !stop.value.why) return { title: stop.value.title, text: stop.value.text(lab) }
      const { question, answer } = stop.value.why(lab)
      return { title: question, text: answer }
    }),

    visit(next: number) {
      index.value = Math.max(0, Math.min(stops.length - 1, next))
      asking.value = false
      hinting.value = Boolean(stop.value.tip || stop.value.ring)
      lab.showStop(stop.value.look)
      lab.playing.value = Boolean(stop.value.plays) && !calm
    },

    toggleWhy() {
      asking.value = !asking.value
      lab.playing.value = false
    },
  }
}
