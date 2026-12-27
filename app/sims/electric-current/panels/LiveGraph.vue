<script setup lang="ts">
import { GRAPH_SECONDS, useLab } from '../lab'
import type { Moment } from '../lab'

/** Lines that grow while the electrons move. */
interface Line {
  name: string
  of: Exclude<keyof Moment, 'time'>
  /** Tailwind class for the line, and for its name. */
  colour: string
  thick?: boolean
}
const { lines, label, reach = 4 } = defineProps<{
  lines: readonly Line[]
  /** What the graph shows, for people who can't see it. */
  label: string
  /** The graph always shows at least this far above and below zero. */
  reach?: number
}>()

const WIDTH = 100
const HEIGHT = 40
const { history } = useLab()

const scale = computed(() => {
  const values = history.value.flatMap(moment => lines.map(({ of }) => moment[of]))
  const [low, high] = [Math.min(-reach, ...values), Math.max(reach, ...values)]
  const start = history.value[0]?.time ?? 0
  return {
    x: (time: number) => (time - start) / GRAPH_SECONDS * WIDTH,
    y: (value: number) => HEIGHT - 1 - (value - low) / (high - low) * (HEIGHT - 2),
  }
})
const drawn = computed(() => lines.map(line => ({
  ...line,
  points: history.value.map(moment => `${scale.value.x(moment.time).toFixed(2)},${scale.value.y(moment[line.of]).toFixed(2)}`).join(' '),
})))
</script>

<template>
  <div>
    <svg
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      preserveAspectRatio="none"
      role="img"
      :aria-label="label"
      class="h-16 w-full"
    >
      <line
        x1="0"
        :x2="WIDTH"
        :y1="scale.y(0)"
        :y2="scale.y(0)"
        class="stroke-(--ui-border-accented)"
        vector-effect="non-scaling-stroke"
      />
      <polyline
        v-for="{ name, points, colour, thick } in drawn"
        :key="name"
        :points="points"
        fill="none"
        stroke="currentColor"
        :class="colour"
        :stroke-width="thick ? 3 : 1.5"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <p class="flex gap-4 text-[13px] font-semibold">
      <span
        v-for="{ name, colour } in lines"
        :key="name"
        :class="colour"
      >{{ name }}</span>
    </p>
  </div>
</template>
