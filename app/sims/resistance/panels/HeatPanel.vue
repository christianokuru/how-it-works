<script setup lang="ts">
import { ohms } from '../../electricity/units'
import { useLab } from '../lab'
import HeatSlider from './HeatSlider.vue'
import PictureReadings from './PictureReadings.vue'

const emit = defineEmits<{ tapped: [] }>()
const { resistance } = useLab()
</script>

<template>
  <div>
    <!-- Copper melts at 1,085 °C, so the slider stops before it. -->
    <HeatSlider
      :max="1000"
      @tapped="emit('tapped')"
    />
    <PictureReadings />
    <LessonPanelsSumRow
      class="mt-0.5 text-[15px]"
      name="Resistance of 1 metre"
    >
      <b>{{ ohms(resistance) }}</b>
    </LessonPanelsSumRow>
  </div>
</template>
