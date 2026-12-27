<script setup lang="ts">
import { useLab } from '../lab'
import type { Area } from '../lab'

/** Buttons that change how thick the wire is. */
defineProps<{ options: readonly { value: Area, name: string }[] }>()
const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const area = computed({
  get: () => lab.area.value,
  set(next) {
    lab.cutTo(next)
    emit('tapped')
  },
})
</script>

<template>
  <LessonPanelsChoiceRow
    v-model="area"
    :options="options"
  />
</template>
