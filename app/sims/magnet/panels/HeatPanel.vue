<script setup lang="ts">
import { ROOM, useLab } from '../lab'
import LinedUp from './LinedUp.vue'

const emit = defineEmits<{ tapped: [] }>()
const { temperature } = useLab()
watch(temperature, () => emit('tapped'))
</script>

<template>
  <div>
    <LessonPanelsSliderRow
      v-model="temperature"
      name="Heat"
      :min="ROOM"
      :max="1000"
      :step="10"
      :shown="`${temperature.toLocaleString('en-GB')} °C`"
    />
    <LinedUp />
  </div>
</template>
