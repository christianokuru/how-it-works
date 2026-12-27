<script setup lang="ts">
import { lessons } from '#shared/lessons'

usePageMeta({
  title: 'All lessons',
  description: 'Every lesson answers one question about how deep learning works, and shows it happening step by step.',
})
</script>

<template>
  <UContainer class="py-12">
    <h1 class="text-3xl font-semibold text-highlighted sm:text-4xl">
      All lessons
    </h1>
    <p class="mt-3 mb-8 max-w-prose text-toned">
      Each one answers a single question, and shows you the answer happening. Start at the top if you’re new.
    </p>
    <h2 class="sr-only">
      Lessons in order
    </h2>
    <LessonList :lessons="lessons" />
  </UContainer>
</template>
