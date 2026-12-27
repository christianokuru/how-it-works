<script setup lang="ts">
import BulbReadings from '../../electricity/BulbReadings.vue'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { count, readings } = useLab()
watch(count, () => emit('tapped'))
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="count"
      :options="[{ value: 1, name: '1 cell' }, { value: 2, name: '2 cells' }, { value: 3, name: '3 cells' }]"
    />
    <BulbReadings
      class="mt-2"
      v-bind="readings"
    />
  </div>
</template>
