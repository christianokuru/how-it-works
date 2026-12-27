<script setup lang="ts">
import { lessons } from '#shared/lessons'

const { site } = useAppConfig()
const firstLesson = `/lessons/${lessons[0]!.slug}`

usePageMeta({
  title: 'See how a neural network works, from the inside',
  description: site.description,
  about: { '@type': 'WebSite', 'name': site.name, 'description': site.description },
})
</script>

<template>
  <div>
    <UContainer class="grid max-w-6xl items-center gap-x-16 gap-y-4 pt-5 pb-14 md:grid-cols-[minmax(0,1fr)_380px] md:py-16">
      <div>
        <h1 class="text-[28px] leading-[1.1] font-semibold text-balance text-highlighted sm:text-4xl md:text-5xl">
          Draw a digit. Can a neural network read it?
        </h1>
        <p class="mt-2 max-w-prose text-toned md:mt-4 md:text-lg">
          When you start drawing, a real one starts learning on your device.
        </p>
      </div>
      <div class="mx-auto w-full max-w-[380px]">
        <HomeDemo :lesson-path="firstLesson" />
        <p class="mt-3 text-sm text-muted">
          It all runs on your own device. Your drawing is never sent anywhere.
        </p>
      </div>
    </UContainer>

    <UContainer
      as="section"
      class="border-t border-default py-14"
    >
      <h2 class="max-w-2xl text-3xl leading-tight font-semibold text-balance text-highlighted">
        {{ site.promise }}
      </h2>
      <p class="mt-4 max-w-prose text-toned">
        You follow the numbers through a real network, change them, and see what happens. No maths or coding needed.
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <UButton
          :to="firstLesson"
          size="xl"
        >
          Start the first lesson
        </UButton>
        <p class="text-muted">
          Free during early access
        </p>
      </div>
    </UContainer>

    <UContainer
      as="section"
      class="pb-16"
    >
      <h2 class="mb-5 text-2xl font-semibold text-highlighted">
        What you’ll go inside
      </h2>
      <LessonList :lessons="lessons" />
    </UContainer>
  </div>
</template>
