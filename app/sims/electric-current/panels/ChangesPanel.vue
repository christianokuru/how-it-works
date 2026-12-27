<script setup lang="ts">
import type { Cell } from '../../electricity/engine'
import { useLab } from '../lab'
import type { Gap } from '../../electricity/picture'
import BulbReadings from '../../electricity/BulbReadings.vue'

interface Change {
  name: string
  gap: Gap | null
  cells: readonly Cell[]
  /** What happened, and why. */
  result: string
}

const changes: readonly Change[] = [
  { name: 'Cut the wire', gap: 'cut', cells: [1, 1], result: '<b>Off.</b> There’s a push, but no full loop.' },
  { name: 'Put in plastic', gap: 'plastic', cells: [1, 1], result: '<b>Off.</b> Plastic has no free electrons, so it’s as good as a gap.' },
  { name: 'Turn one cell round', gap: null, cells: [1, -1], result: '<b>Off.</b> The cells push against each other: 1.5 V − 1.5 V = 0 V.' },
  { name: 'Turn both round', gap: null, cells: [-1, -1], result: '<b>Still on.</b> The electrons drift the other way round.' },
]

const emit = defineEmits<{ tapped: [] }>()
const { gap, cells, readings } = useLab()
const chosen = ref<Change | null>(null)

/** Tapping the same change again puts the torch back. */
const make = (change: Change) => {
  chosen.value = chosen.value === change ? null : change
  gap.value = chosen.value?.gap ?? null
  cells.value = chosen.value?.cells ?? [1, 1]
  emit('tapped')
}
</script>

<template>
  <div>
    <!-- eslint-disable vue/no-v-html -->
    <p
      class="mb-1.5 min-h-5.5 text-[15px]"
      role="status"
      v-html="chosen?.result ?? 'Nothing has changed yet. The bulb is on.'"
    />
    <div class="grid grid-cols-2 gap-2">
      <LessonButton
        v-for="change in changes"
        :key="change.name"
        :pressed="change === chosen"
        @click="make(change)"
      >
        {{ change.name }}
      </LessonButton>
    </div>
    <BulbReadings
      class="mt-1.5"
      v-bind="readings"
    />
  </div>
</template>
