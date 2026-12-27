<script setup lang="ts">
import BulbReadings from '../electricity/BulbReadings.vue'
import { useLab } from './lab'
import FlowRows from './panels/FlowRows.vue'
import HoursSlider from './panels/HoursSlider.vue'

const { depth } = defineProps<{ depth: number }>()
const lab = useLab()
const { closed, count, flow, load, readings, spent } = lab
const IONS = 2
const title = computed(() => {
  if (spent.value === 1) return 'The cells are flat'
  if (!closed.value) return 'The switch is open'
  return flow.value.current > 0 ? 'The cells are working' : 'No current'
})
const texts = [
  'Change anything and watch. Tap a glass to look closer.',
  'The zinc gets thinner and the copper thicker as the hours go by.',
  'This is one of the cells. Open the switch, and the plates settle.',
]
</script>

<template>
  <div>
    <LessonText
      :title="title"
      :text="texts[depth]!"
    />
    <FlowRows
      v-if="depth === IONS"
      class="mt-2"
    />
    <BulbReadings
      v-else
      class="mt-2"
      v-bind="readings"
    />
    <div class="mt-2 grid grid-cols-2 gap-2">
      <LessonButton
        :pressed="closed"
        @click="lab.flipSwitch()"
      >
        {{ closed ? 'Open the switch' : 'Close the switch' }}
      </LessonButton>
      <LessonButton
        :pressed="load === 'wire'"
        @click="load = load === 'wire' ? 'bulb' : 'wire'"
      >
        {{ load === 'wire' ? 'Put the bulb back' : 'Take the bulb out' }}
      </LessonButton>
    </div>
    <LessonPanelsChoiceRow
      v-model="count"
      class="mt-2"
      :options="[{ value: 1, name: '1 cell' }, { value: 2, name: '2 cells' }, { value: 3, name: '3 cells' }]"
    />
    <HoursSlider />
  </div>
</template>
