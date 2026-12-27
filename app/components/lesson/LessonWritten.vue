<script setup lang="ts">
import type { WrittenLesson } from '#shared/types'

defineProps<{ lesson: WrittenLesson }>()
</script>

<template>
  <article class="mx-auto w-full max-w-2xl px-4 pt-16 pb-24 leading-relaxed">
    <!-- eslint-disable vue/no-v-html -->
    <h2 class="text-2xl leading-tight font-semibold text-highlighted">
      The whole lesson, written out
    </h2>
    <p class="mt-2 text-muted">
      The same words and the same numbers as the lesson above, for when you would rather read.
    </p>
    <section
      v-for="part in lesson.parts"
      :key="part.title"
      class="mt-12"
    >
      <h3 class="border-b border-default pb-2 text-xl font-semibold text-highlighted">
        {{ part.title }}
      </h3>
      <section
        v-for="stop in part.stops"
        :key="stop.title"
        class="mt-7"
      >
        <h4 class="text-lg font-semibold text-highlighted">
          {{ stop.title }}
        </h4>
        <p
          class="mt-1"
          v-html="stop.text"
        />
        <div
          v-if="stop.why"
          class="mt-3 border-l-2 border-warning pl-4"
        >
          <h5 class="font-semibold text-warning">
            {{ stop.why.question }}
          </h5>
          <p
            class="mt-1 text-toned"
            v-html="stop.why.answer"
          />
        </div>
      </section>
    </section>
    <p class="mt-12 text-sm text-muted">
      {{ lesson.credits }}
    </p>
  </article>
</template>
