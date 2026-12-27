<script setup lang="ts">
/** Shown for a moment, while the sim is on its way. */
defineProps<{ title: string, summary: string }>()
</script>

<template>
  <LessonPlayer :title="title">
    <template #picture>
      <div />
    </template>
    <p>{{ summary }}</p>
    <p class="mt-2 text-muted">
      Opening the lesson…
    </p>
  </LessonPlayer>
</template>
