<script setup lang="ts">
import { lessons } from '#shared/lessons'

const { site } = useAppConfig()
const first = lessons[0]!

useSeoMeta({ title: 'Go inside and see it happen' })
</script>

<template>
  <div>
    <UContainer class="py-14 sm:py-20">
      <h1 class="max-w-3xl text-4xl leading-[1.05] font-semibold text-balance text-highlighted sm:text-5xl">
        {{ site.promise }}
      </h1>
      <p class="mt-5 max-w-prose text-lg text-toned">
        Learn deep learning from inside a real neural network. You follow the numbers, change them, and see what happens. No maths or coding needed.
      </p>
      <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <UButton
          :to="`/lessons/${first.slug}`"
          size="xl"
        >
          See the first lesson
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
