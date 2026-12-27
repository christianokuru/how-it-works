<script setup lang="ts">
import { useLab } from '../lab'
import LinedUp from './LinedUp.vue'

const emit = defineEmits<{ tapped: [] }>()
const { guess, way, magnetHere } = useLab()
magnetHere.value = true
const turn = () => {
  way.value = -1
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="[{ value: 'pushed', name: 'It’s pushed away' }, { value: 'pulled', name: 'It’s still pulled' }]"
      right="pulled"
      @guessed="turn"
    />
    <LessonPanelsChoiceRow
      v-if="guess !== null"
      v-model="way"
      class="my-1.5"
      :options="[{ value: 1, name: 'North faces it' }, { value: -1, name: 'South faces it' }]"
    />
    <LinedUp class="mt-2" />
  </div>
</template>
