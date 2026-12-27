<script setup lang="ts">
/** Current against push. Each line is worked out point by point, and a dot shows where we are now. */
interface Line {
  name: string
  /** Amperes at this many volts. */
  at: (volts: number) => number
  /** Tailwind class for the line and its name. */
  colour: string
  /** Volts the line reaches. */
  until: number
}
const { lines, now, volts, amperes } = defineProps<{
  lines: readonly Line[]
  now: { push: number, current: number }
  /** The far ends of the graph. */
  volts: number
  amperes: number
  label: string
}>()

const WIDTH = 100
const HEIGHT = 50
const STEPS = 40
const x = (push: number) => push / volts * WIDTH
const y = (current: number) => HEIGHT - current / amperes * HEIGHT
const drawn = computed(() => lines.map(({ name, colour, at, until }) => ({
  name,
  colour,
  points: Array.from({ length: STEPS + 1 }, (_, step) => {
    const push = until * step / STEPS
    return `${x(push).toFixed(2)},${y(at(push)).toFixed(2)}`
  }).join(' '),
})))
</script>

<template>
  <div>
    <div class="relative">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        preserveAspectRatio="none"
        role="img"
        :aria-label="label"
        class="h-20 w-full overflow-visible border-b border-l border-accented"
      >
        <polyline
          v-for="{ name, colour, points } in drawn"
          :key="name"
          :points="points"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          :class="colour"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <span
        class="absolute size-3 -translate-1/2 rounded-full bg-inverted"
        :style="{ left: `${x(now.push)}%`, top: `${y(now.current) / HEIGHT * 100}%` }"
      />
      <span class="absolute top-0 left-1.5 text-[13px] text-muted">{{ amperes }} A</span>
    </div>
    <p class="flex justify-between text-[13px] font-semibold">
      <span class="flex gap-4">
        <span
          v-for="{ name, colour } in lines"
          :key="name"
          :class="colour"
        >{{ name }}</span>
      </span>
      <span class="font-normal text-muted">{{ volts }} V</span>
    </p>
  </div>
</template>
