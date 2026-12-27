<script setup lang="ts">
import { pathOf, readyFirst, readyIn } from '#shared/subjects'
import type { Subject, Topic } from '#shared/types'

const { subject } = defineProps<{ subject: Subject }>()
const topics = readyFirst(subject.topics)

const countOf = ({ lessons }: Topic) => lessons.length === 1 ? '1 subtopic' : `${lessons.length} subtopics`
const readyCount = (topic: Topic) => readyIn([topic]).length
</script>

<template>
  <ul class="grid gap-2.5 sm:grid-cols-2">
    <li
      v-for="topic in topics"
      :key="topic.slug"
      class="relative flex items-center gap-3 rounded-xl border border-default bg-muted p-4 hover:border-accented has-focus-visible:border-primary"
    >
      <div class="min-w-0 flex-1">
        <h2 class="leading-snug font-semibold text-highlighted">
          <NuxtLink
            :to="pathOf.topic(subject, topic)"
            class="outline-none after:absolute after:inset-0"
          >{{ topic.title }}</NuxtLink>
        </h2>
        <p class="mt-0.5 text-sm text-muted">
          {{ countOf(topic) }}<span
            v-if="readyCount(topic)"
            class="text-primary"
          >, {{ readyCount(topic) }} open</span>
        </p>
      </div>
      <UIcon
        name="i-lucide-chevron-right"
        class="size-5 shrink-0 text-muted"
      />
    </li>
  </ul>
</template>
