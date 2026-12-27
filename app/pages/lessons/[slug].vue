<script setup lang="ts">
import { findLesson } from '#shared/lessons'

definePageMeta({ layout: 'lesson' })

const route = useRoute()
const lesson = findLesson(String(route.params.slug))
const { canOpen } = useAccess()

if (!lesson || lesson.status === 'soon' || !canOpen(lesson)) {
  throw createError({ statusCode: 404, statusMessage: 'Lesson not found', fatal: true })
}

useSeoMeta({ title: lesson.title, description: lesson.summary })
</script>

<template>
  <div
    v-if="lesson"
    class="flex flex-1 flex-col"
  >
    <header class="flex items-center justify-between gap-3 px-4 py-2">
      <h1 class="text-lg leading-tight font-semibold text-highlighted">
        {{ lesson.title }}
      </h1>
      <UButton
        to="/lessons"
        color="neutral"
        variant="outline"
      >
        Lessons
      </UButton>
    </header>
    <div class="grid flex-1 place-content-center gap-3 px-6 py-16 text-center">
      <p class="text-xl font-semibold text-highlighted">
        This lesson is almost ready
      </p>
      <p class="max-w-md text-toned">
        {{ lesson.summary }}
      </p>
    </div>
  </div>
</template>
