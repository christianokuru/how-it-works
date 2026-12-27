<script setup lang="ts">
import { useLab } from '../lab'
import LinedUp from './LinedUp.vue'
import MagnetSlider from './MagnetSlider.vue'

const emit = defineEmits<{ tapped: [] }>()
const { magnetHere } = useLab()
magnetHere.value = true
</script>

<template>
  <div>
    <MagnetSlider @tapped="emit('tapped')" />
    <LinedUp />
  </div>
</template>
