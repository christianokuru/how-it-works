<script setup lang="ts">
import { useLab } from '../lab'
import { FURTHEST } from '../table'

/** Moves the magnet to the right, towards the thing in front of it. */
const emit = defineEmits<{ tapped: [] }>()
const { moved } = useLab()
watch(moved, () => emit('tapped'), { flush: 'sync' })
</script>

<template>
  <LessonPanelsSliderRow
    v-model="moved"
    name="Magnet"
    :min="0"
    :max="FURTHEST"
    :step="0.5"
    :shown="moved === FURTHEST ? 'closest' : moved ? 'closer' : 'far away'"
  />
</template>
