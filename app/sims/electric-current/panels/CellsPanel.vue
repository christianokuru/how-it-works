<script setup lang="ts">
import { useLab } from '../lab'
import BulbReadings from './BulbReadings.vue'

const emit = defineEmits<{ tapped: [] }>()
const { cells } = useLab()
const count = computed({
  get: () => cells.value.length,
  set(next) {
    cells.value = next === 1 ? [1] : [1, 1]
    emit('tapped')
  },
})
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="count"
      :options="[{ value: 1, name: '1 cell' }, { value: 2, name: '2 cells' }]"
    />
    <BulbReadings class="mt-2" />
  </div>
</template>
