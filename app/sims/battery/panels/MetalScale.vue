<script setup lang="ts">
import { PLATES } from '../../electricity/cell'
import type { Plate } from '../../electricity/cell'

/** Metals by how hard they pull electrons. The line between the two chosen ones is the push. */
const { chosen } = defineProps<{ chosen: readonly [Plate, Plate], push: number }>()
const LOWEST = -0.9
const HIGHEST = 0.9
const at = (metal: Plate) => (PLATES[metal].potential - LOWEST) / (HIGHEST - LOWEST) * 100
const ends = computed(() => chosen.map(at).sort((a, b) => a - b) as [number, number])
const metals = Object.keys(PLATES) as Plate[]
</script>

<template>
  <div
    class="relative h-16"
    role="group"
    aria-label="Metals in order. Zinc lets go of electrons most easily, then iron, then copper. Silver pulls them hardest."
  >
    <div class="absolute inset-x-0 top-7 h-px bg-accented" />
    <div
      class="absolute top-[26px] h-[5px] rounded bg-primary"
      :style="{ left: `${ends[0]}%`, width: `${ends[1] - ends[0]}%` }"
    />
    <div
      v-for="metal in metals"
      :key="metal"
      class="absolute flex -translate-x-1/2 flex-col items-center text-[13px] font-semibold"
      :class="chosen.includes(metal) ? 'text-highlighted' : 'text-muted'"
      :style="{ left: `${at(metal)}%` }"
    >
      {{ PLATES[metal].name }}
      <span
        class="mt-0.5 size-3 rounded-full"
        :class="chosen.includes(metal) ? 'bg-primary' : 'bg-accented'"
      />
    </div>
    <span class="absolute bottom-0 left-0 text-[13px] text-muted">lets go</span>
    <b
      class="absolute bottom-0 left-1/2 -translate-x-1/2 text-[17px] text-primary"
      role="status"
    >{{ push.toFixed(2) }} V</b>
    <span class="absolute right-0 bottom-0 text-[13px] text-muted">pulls hard</span>
  </div>
</template>
