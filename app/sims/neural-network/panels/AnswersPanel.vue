<script setup lang="ts">
import { useLab } from '../lab'

/** The three strongest answers. The right one is always among them. */
const { chances, label } = useLab()
const rows = computed(() => {
  const best = [...chances.value.keys()].sort((a, b) => chances.value[b]! - chances.value[a]!).slice(0, 3)
  if (label.value !== null && !best.includes(label.value)) best[2] = label.value
  return best
})
</script>

<template>
  <div>
    <LessonPanelsShareBar
      v-for="digit in rows"
      :key="digit"
      :name="digit === label ? `${digit} ✓` : String(digit)"
      :share="chances[digit]!"
      :colour="digit === label ? 'bg-steel-50' : 'bg-primary'"
      class="*:first:w-9 *:first:font-semibold"
      :class="{ 'text-highlighted': digit === label }"
    />
  </div>
</template>
