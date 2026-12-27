<script setup lang="ts">
import LengthSlider from './LengthSlider.vue'
import OhmsSum from './OhmsSum.vue'

const emit = defineEmits<{ tapped: [] }>()
</script>

<template>
  <div>
    <LengthSlider @tapped="emit('tapped')" />
    <OhmsSum />
  </div>
</template>
