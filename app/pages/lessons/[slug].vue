<script setup lang="ts">
import { findLesson } from '#shared/lessons'
import type { WrittenLesson } from '#shared/types'

definePageMeta({ layout: 'lesson' })

const route = useRoute()
const lesson = findLesson(String(route.params.slug))
const { canOpen } = useAccess()

if (!lesson?.sim || lesson.status === 'soon' || !canOpen(lesson)) {
  throw createError({ statusCode: 404, statusMessage: 'Lesson not found', fatal: true })
}

useSeoMeta({ title: lesson.title, description: lesson.summary })

/** Each sim is its own download, so a page only loads the one it shows. */
const sims = import.meta.glob<{ default: Component }>('~/sims/*/Sim.vue')
const Sim = defineAsyncComponent(async () => {
  const load = Object.entries(sims).find(([path]) => path.endsWith(`/${lesson.sim}/Sim.vue`))![1]
  return (await load()).default
})

// Written while the site is built, by the same words and a network that really trained. Visitors only download the text.
const { data: written } = await useAsyncData(`written-${lesson.slug}`, async () => {
  if (import.meta.client) return null
  const writers = import.meta.glob<{ writeLesson: () => WrittenLesson }>('~/sims/*/written.ts')
  const load = Object.entries(writers).find(([path]) => path.endsWith(`/${lesson.sim}/written.ts`))![1]
  return (await load()).writeLesson()
})
</script>

<template>
  <div v-if="lesson">
    <h1 class="sr-only">
      {{ lesson.title }}
    </h1>
    <ClientOnly>
      <Suspense>
        <Sim :title="lesson.title" />
        <template #fallback>
          <LessonOpening
            :title="lesson.title"
            :summary="lesson.summary"
          />
        </template>
      </Suspense>
      <template #fallback>
        <LessonOpening
          :title="lesson.title"
          :summary="lesson.summary"
        />
      </template>
    </ClientOnly>
    <LessonWritten
      v-if="written"
      id="written"
      :lesson="written"
    />
  </div>
</template>
