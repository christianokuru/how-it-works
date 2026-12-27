<script setup lang="ts">
import type { Lesson } from '#shared/types'

defineProps<{ lessons: Lesson[] }>()

const { canOpen } = useAccess()
const hasPage = (lesson: Lesson) => lesson.status !== 'soon' && canOpen(lesson)
const statusText = { ready: 'Open', building: 'Almost ready', soon: 'Coming soon' } as const

const { progress } = useProgress()
const statusOf = ({ slug, status }: Lesson) => {
  const saved = progress.value[slug]
  if (!saved || status !== 'ready') return statusText[status]
  if (saved.finished) return 'Finished'
  return saved.step > 1 ? `Continue, ${saved.step} of ${saved.steps}` : statusText.ready
}
</script>

<template>
  <ol class="divide-y divide-default border-y border-default">
    <li
      v-for="lesson in lessons"
      :key="lesson.slug"
      class="relative grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <h3
        class="text-lg leading-snug font-semibold"
        :class="hasPage(lesson) ? 'text-highlighted' : 'text-muted'"
      >
        <NuxtLink
          v-if="hasPage(lesson)"
          :to="`/lessons/${lesson.slug}`"
          class="after:absolute after:inset-0"
        >{{ lesson.title }}</NuxtLink>
        <template v-else>
          {{ lesson.title }}
        </template>
      </h3>
      <p
        class="text-sm sm:row-span-2 sm:pt-1"
        :class="hasPage(lesson) ? 'text-primary' : 'text-muted'"
      >
        {{ statusOf(lesson) }}
      </p>
      <p class="max-w-prose text-muted">
        {{ lesson.summary }}
      </p>
    </li>
  </ol>
</template>
