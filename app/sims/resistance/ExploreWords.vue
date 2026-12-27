<script setup lang="ts">
import BulbReadings from '../electricity/BulbReadings.vue'
import { METALS } from '../electricity/metals'
import { ohms } from '../electricity/units'
import { TESTED, useLab } from './lab'
import AreaRow from './panels/AreaRow.vue'
import HeatSlider from './panels/HeatSlider.vue'
import LengthSlider from './panels/LengthSlider.vue'
import MetalRow from './panels/MetalRow.vue'

const { depth } = defineProps<{ depth: number }>()
const { metal, push, readings, resistance } = useLab()
const areas = [{ value: 'thin', name: 'Half area' }, { value: 'middle', name: 'Normal' }, { value: 'thick', name: 'Double' }] as const
const cells = [{ value: 1.5, name: '1 cell' }, { value: 3, name: '2 cells' }]
const texts = [
  'Build any wire and watch the bulb. Tap the wire to go inside it.',
  'Tap any electron to follow it. All metals are drawn with copper’s pattern of atoms.',
  'You’re next to one electron. Between the bumps it flies straight.',
]
</script>

<template>
  <div>
    <LessonText
      :title="`${METALS[metal].name}: ${ohms(resistance)}`"
      :text="texts[depth]!"
    />
    <BulbReadings
      class="mt-2"
      v-bind="readings"
    />
    <MetalRow
      class="mt-2"
      :metals="TESTED"
    />
    <LengthSlider />
    <AreaRow :options="areas" />
    <!-- Aluminium melts at 660 °C, so the slider stops before it. -->
    <HeatSlider :max="600" />
    <LessonPanelsChoiceRow
      v-model="push"
      :options="cells"
    />
  </div>
</template>
