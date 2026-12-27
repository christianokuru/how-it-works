<script setup lang="ts">
import TrainingTimeline from './TrainingTimeline.vue'
import WeightsAgainstPicture from './WeightsAgainstPicture.vue'
</script>

<template>
  <div>
    <WeightsAgainstPicture follow-gold />
    <TrainingTimeline />
  </div>
</template>
