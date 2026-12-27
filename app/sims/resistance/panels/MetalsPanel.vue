<script setup lang="ts">
import BulbReadings from '../../electricity/BulbReadings.vue'
import { METALS } from '../../electricity/metals'
import { ohms } from '../../electricity/units'
import { TESTED, useLab } from '../lab'
import MetalRow from './MetalRow.vue'

const emit = defineEmits<{ tapped: [] }>()
const { metal, readings, resistance } = useLab()
/** In the unit textbooks use for metals, so there are no tiny powers of ten to read. */
const resistivity = computed(() => (METALS[metal.value].resistivity * 1e8).toPrecision(3))
</script>

<template>
  <div>
    <MetalRow
      :metals="TESTED"
      @tapped="emit('tapped')"
    />
    <div class="mt-1.5 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Resistivity, ρ">
        <b class="text-primary">{{ resistivity }} × 10<sup>−8</sup> Ω m</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Resistance of this wire">
        <b>{{ ohms(resistance) }}</b>
      </LessonPanelsSumRow>
    </div>
    <BulbReadings
      class="mt-2"
      v-bind="readings"
    />
  </div>
</template>
