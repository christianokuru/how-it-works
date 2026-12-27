<script setup lang="ts">
import MagnetSlider from './MagnetSlider.vue'
import PullRows from './PullRows.vue'

const emit = defineEmits<{ tapped: [] }>()
</script>

<template>
  <div>
    <MagnetSlider @tapped="emit('tapped')" />
    <PullRows />
  </div>
</template>
