<script setup lang="ts">
import { amps } from '../facts'
import { useLab } from '../lab'
import GuessRow from './GuessRow.vue'

const emit = defineEmits<{ tapped: [] }>()
const { guess, flow } = useLab()
const answers = [{ value: 'less', name: 'Less' }, { value: 'same', name: 'The same' }]
</script>

<template>
  <div>
    <GuessRow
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
