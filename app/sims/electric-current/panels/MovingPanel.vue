<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { guess, electrons, forward } = useLab()
const show = () => {
  electrons.value = 'moving'
  emit('tapped')
}
const answers = [{ value: 'still', name: 'Sitting still' }, { value: 'moving', name: 'Moving' }]
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="answers"
      right="moving"
      @guessed="show"
    />
    <div
      v-if="guess !== null"
      class="mt-1.5 grid gap-0.5"
    >
      <LessonPanelsShareBar
        name="Going left"
        :share="1 - forward"
      />
      <LessonPanelsShareBar
        name="Going right"
        :share="forward"
      />
    </div>
  </div>
</template>
