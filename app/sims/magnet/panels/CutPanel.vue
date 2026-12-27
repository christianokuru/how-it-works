<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { guess, pieces } = useLab()
const cut = () => {
  pieces.value = 2
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="[{ value: 'halves', name: 'One north, one south' }, { value: 'magnets', name: 'Two whole magnets' }]"
      right="magnets"
      @guessed="cut"
    />
    <LessonPanelsChoiceRow
      v-if="guess !== null"
      v-model="pieces"
      class="mt-1.5"
      :options="[{ value: 1, name: 'Whole' }, { value: 2, name: '2 pieces' }, { value: 4, name: '4 pieces' }]"
    />
  </div>
</template>
