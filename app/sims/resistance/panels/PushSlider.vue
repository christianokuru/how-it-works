<script setup lang="ts">
import { volts } from '../../electricity/units'
import { useLab } from '../lab'

defineProps<{ min: number, max: number }>()
const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const push = computed({
  get: () => lab.push.value,
  set(next) {
    lab.pushWith(next)
    emit('tapped')
  },
})
</script>

<template>
  <LessonPanelsSliderRow
    v-model="push"
    name="Push"
    :min="min"
    :max="max"
    :step="0.5"
    :shown="volts(push)"
  />
</template>
