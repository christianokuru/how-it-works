<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { length: metres } = useLab()
const length = computed({
  get: () => metres.value,
  set(next) {
    metres.value = next
    emit('tapped')
  },
})
</script>

<template>
  <LessonPanelsSliderRow
    v-model="length"
    name="Length"
    :min="0.25"
    :max="2"
    :step="0.25"
    :shown="`${length} m`"
  />
</template>
