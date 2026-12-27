<script setup lang="ts">
/** One column for each digit. The tallest ones worth noticing are lit. */
const { values, lit, names = [] } = defineProps<{ values: readonly number[], lit: readonly number[], names?: readonly string[] }>()

const TALLEST = 64
const height = (value: number) => `${Math.max(2, value / Math.max(...values) * TALLEST)}px`
</script>

<template>
  <div class="grid grid-cols-[repeat(10,minmax(0,1fr))] items-end gap-[5px] text-center text-sm text-muted">
    <div
      v-for="(value, digit) in values"
      :key="digit"
      :class="{ 'font-semibold text-highlighted': lit.includes(digit) }"
    >
      <small
        v-if="names[digit]"
        class="block text-xs"
      >{{ names[digit] }}</small>
      <span
        class="mb-[3px] block rounded-t-[3px]"
        :class="lit.includes(digit) ? 'bg-primary' : 'bg-steel-700'"
        :style="{ height: height(value) }"
      />
      {{ digit }}
    </div>
  </div>
</template>
