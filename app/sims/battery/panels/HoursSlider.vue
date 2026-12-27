<script setup lang="ts">
import { HOURS_OF_LIGHT } from '../../electricity/cell'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const hours = computed({
  get: () => lab.hours.value,
  set(next) {
    lab.burn(next)
    emit('tapped')
  },
})
</script>

<template>
  <LessonPanelsSliderRow
    v-model="hours"
    name="Time"
    :min="0"
    :max="HOURS_OF_LIGHT"
    :step="1"
    :shown="`${hours} h`"
  />
</template>
