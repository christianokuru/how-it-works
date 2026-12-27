<script setup lang="ts">
import { findTopic, pathOf, readyIn } from '#shared/subjects'

const { params } = useRoute()
const found = findTopic(String(params.subject), String(params.topic))
if (!found) throw createError({ statusCode: 404, statusMessage: 'Topic not found', fatal: true })

const { subject, topic } = found
const ready = readyIn([topic])[0]

usePageMeta({
  title: `${topic.title} | ${subject.title}`,
  description: `Go inside ${topic.title.toLowerCase()} and see it happen. ${topic.lessons.slice(0, 3).map(({ title }) => title).join(' ')}`,
})
// A page with nothing to open yet would only disappoint someone coming from a search.
if (!ready) useSeoMeta({ robots: 'noindex, follow' })

const demos = import.meta.glob<{ default: Component<{ lessonPath: string }> }>('~/sims/*/Demo.vue')
const loadDemo = Object.entries(demos).find(([path]) => path.endsWith(`/${topic.demo}/Demo.vue`))?.[1]
const Demo = loadDemo && defineAsyncComponent(async () => (await loadDemo()).default)
</script>

<template>
  <UContainer class="pt-4 pb-16">
    <SubjectHeader
      :title="topic.title"
      :back="{ to: pathOf.subject(subject), name: subject.title }"
    >
      Each subtopic is a lesson you go inside.
    </SubjectHeader>
    <Demo
      v-if="Demo && ready"
      :lesson-path="pathOf.lesson(ready)"
      class="mb-10"
    />
    <h2 class="sr-only">
      Subtopics
    </h2>
    <LessonList :lessons="topic.lessons" />
    <SubjectTryOpen v-if="!ready" />
  </UContainer>
</template>
