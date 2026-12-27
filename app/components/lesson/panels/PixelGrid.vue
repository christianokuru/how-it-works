<script setup lang="ts">
const { values, kind, marked = undefined } = defineProps<{
  /** 64 numbers, row by row. */
  values: ArrayLike<number>
  /** brightness: black to white. weights: red below zero, blue above it. */
  kind: 'brightness' | 'weights'
  marked?: number
}>()

const cells = computed(() => {
  const all = Array.from(values)
  const biggest = kind === 'brightness' ? 1 : Math.max(1e-9, ...all.map(Math.abs))
  return all.map((value) => {
    const share = Math.min(100, Math.abs(value) / biggest * 100)
    const colour = kind === 'brightness' ? 'steel-200' : value < 0 ? 'danger-400' : 'electric-400'
    return `color-mix(in srgb, var(--color-${colour}) ${share}%, var(--color-steel-900))`
  })
})
</script>

<template>
  <svg
    viewBox="0 0 80 80"
    aria-hidden="true"
  >
    <rect
      v-for="(fill, index) in cells"
      :key="index"
      :x="index % 8 * 10"
      :y="Math.floor(index / 8) * 10"
      width="9.2"
      height="9.2"
      :style="{ fill }"
      :class="{ 'stroke-warning stroke-[2.4]': index === marked }"
    />
  </svg>
</template>
