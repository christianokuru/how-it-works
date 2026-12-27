<script setup lang="ts">
import { isReady, pathOf } from '#shared/subjects'
import type { Lesson } from '#shared/types'

defineProps<{ lessons: readonly Lesson[] }>()

const { canOpen } = useAccess()
const { progress } = useProgress()
const opens = (lesson: Lesson) => isReady(lesson) && canOpen(lesson)

const statusOf = (lesson: Lesson) => {
  if (!isReady(lesson)) return 'Coming soon'
  const saved = progress.value[lesson.slug]
  if (!saved) return 'Open'
  if (saved.finished) return 'Finished'
  return saved.step > 1 ? `Continue, ${saved.step} of ${saved.steps}` : 'Open'
}
</script>

<template>
  <ol class="divide-y divide-default border-y border-default">
    <li
      v-for="lesson in lessons"
      :key="lesson.title"
      class="relative grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <h3
        class="text-lg leading-snug font-semibold"
        :class="opens(lesson) ? 'text-highlighted' : 'text-muted'"
      >
        <NuxtLink
          v-if="isReady(lesson) && canOpen(lesson)"
          :to="pathOf.lesson(lesson)"
          class="after:absolute after:inset-0"
        >{{ lesson.title }}</NuxtLink>
        <template v-else>
          {{ lesson.title }}
        </template>
      </h3>
      <p
        class="text-sm sm:row-span-2 sm:pt-1"
        :class="opens(lesson) ? 'text-primary' : 'text-muted'"
      >
        {{ statusOf(lesson) }}
      </p>
      <p
        v-if="lesson.summary"
        class="max-w-prose text-muted"
      >
        {{ lesson.summary }}
      </p>
    </li>
  </ol>
</template>
