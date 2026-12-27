<script setup lang="ts">
import DipPanel from './DipPanel.vue'

const emit = defineEmits<{ tapped: [] }>()
</script>

<template>
  <DipPanel
    side="minus"
    plate="zinc"
    atoms="Zinc atoms that let go and stayed away"
    electrons="Extra electrons on the plate"
    @tapped="emit('tapped')"
  />
</template>
