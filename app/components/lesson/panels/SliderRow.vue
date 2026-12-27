<script setup lang="ts">
/** A slider with what it changes written before it, and its value after it. */
const value = defineModel<number>({ required: true })
defineProps<{ name: string, min: number, max: number, step: number, shown?: string }>()
</script>

<template>
  <label class="flex min-h-11 items-center gap-3 text-[15px]">
    <span class="shrink-0 whitespace-nowrap">{{ name }}</span>
    <input
      v-model.number="value"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      class="h-11 min-w-0 flex-1 cursor-pointer accent-primary"
    >
    <b
      v-if="shown"
      class="w-18 shrink-0 text-right"
    >{{ shown }}</b>
  </label>
</template>
