<script setup lang="ts">
import { toKelvin } from '../../electricity/engine'
import { celsius, celsiusOf } from '../../electricity/units'
import { useLab } from '../lab'

const { max } = defineProps<{ max: number }>()
const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { heat } = lab
const degrees = computed({
  get: () => celsiusOf(heat.value),
  set(next) {
    lab.heatTo(toKelvin(next))
    emit('tapped')
  },
})
</script>

<template>
  <LessonPanelsSliderRow
    v-model="degrees"
    name="Heat"
    :min="20"
    :max="max"
    :step="20"
    :shown="celsius(heat)"
  />
</template>
