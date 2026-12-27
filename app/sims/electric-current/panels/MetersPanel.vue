<script setup lang="ts">
import { amps } from '../../electricity/units'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { guess, flow } = useLab()
const answers = [{ value: 'less', name: 'Less' }, { value: 'same', name: 'The same' }]
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="answers"
      right="same"
      @guessed="emit('tapped')"
    />
    <div class="mt-1.5 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Before the bulb">
        <b>{{ amps(flow.current) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="After the bulb">
        <b :class="{ 'text-primary': guess !== null }">{{ guess === null ? '?' : amps(flow.current) }}</b>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
