<script setup lang="ts">
import DipPanel from './DipPanel.vue'

const emit = defineEmits<{ tapped: [] }>()
</script>

<template>
  <DipPanel
    side="plus"
    plate="copper"
    atoms="Copper ions that landed and stayed"
    electrons="Electrons missing on the plate"
    @tapped="emit('tapped')"
  />
</template>
