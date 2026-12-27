<script setup lang="ts">
import BulbReadings from '../../electricity/BulbReadings.vue'
import { percent } from '../../core/text'
import { copperGrown, zincLeft } from '../../electricity/cell'
import { useLab } from '../lab'
import HoursSlider from './HoursSlider.vue'

const emit = defineEmits<{ tapped: [] }>()
const { spent, readings } = useLab()
</script>

<template>
  <div>
    <HoursSlider @tapped="emit('tapped')" />
    <div class="grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Each zinc plate">
        <b>{{ zincLeft(spent).toFixed(1) }} g</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="New copper on each copper plate">
        <b>{{ copperGrown(spent).toFixed(1) }} g</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Copper ions left">
        <b class="text-primary">{{ percent(1 - spent) }}</b>
      </LessonPanelsSumRow>
    </div>
    <BulbReadings
      class="mt-2"
      v-bind="readings"
    />
  </div>
</template>
