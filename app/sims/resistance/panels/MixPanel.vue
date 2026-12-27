<script setup lang="ts">
import { useLab } from '../lab'
import MetalRow from './MetalRow.vue'
import PictureReadings from './PictureReadings.vue'

const emit = defineEmits<{ tapped: [] }>()
const { guess } = useLab()
const answers = [{ value: 'more', name: 'More' }, { value: 'less', name: 'Less' }]
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="answers"
      right="more"
      @guessed="emit('tapped')"
    />
    <template v-if="guess !== null">
      <MetalRow
        class="mt-1.5"
        :metals="['copper', 'nichrome']"
      />
      <PictureReadings class="mt-1.5" />
    </template>
  </div>
</template>
