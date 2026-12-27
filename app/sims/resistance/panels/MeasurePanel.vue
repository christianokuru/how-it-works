<script setup lang="ts">
import { useLab } from '../lab'
import OhmsSum from './OhmsSum.vue'

const emit = defineEmits<{ tapped: [] }>()
const { guess } = useLab()
const answers = [{ value: 'tenth', name: '0.1 Ω' }, { value: 'ten', name: '10 Ω' }]
</script>

<template>
  <div>
    <OhmsSum :hidden="guess === null" />
    <LessonPanelsGuessRow
      v-model="guess"
      class="mt-2"
      :options="answers"
      right="ten"
      @guessed="emit('tapped')"
    />
  </div>
</template>
