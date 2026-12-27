<script setup lang="ts">
import { findLesson, pathOf } from '#shared/subjects'

/** The frame around a sim: the picture on top, the words below it, or beside it on a wide screen. */
defineProps<{
  title: string
  /** Gives the words more room on tall phones, for a picture that is wider than it is tall. */
  roomy?: boolean
}>()

// Read once: while the visitor is leaving, the address already belongs to the next page.
const { subject, topic } = findLesson(String(useRoute().params.slug))!

const words = useTemplateRef('words')
const { hasMore, showMore, toTop } = useMoreBelow(words)
defineExpose({ toTop })
</script>

<template>
  <section
    class="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_372px] max-md:[@media(max-height:640px)]:grid-rows-[auto_minmax(0,1fr)_350px] md:grid-cols-[minmax(0,1fr)_380px] md:grid-rows-[auto_minmax(0,1fr)]"
    :class="{ 'max-md:[@media(min-height:740px)]:grid-rows-[auto_minmax(0,1fr)_450px]': roomy }"
  >
    <header class="flex items-center gap-2 px-4 pt-2 pb-1.5 md:col-span-2 md:px-5 md:py-3.5">
      <UButton
        :to="pathOf.topic(subject, topic)"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        :aria-label="`Back to ${topic.title}`"
        class="-ml-3 size-11"
      />
      <p class="min-w-0 flex-1 text-lg leading-tight font-semibold text-highlighted md:text-2xl">
        {{ title }}
      </p>
      <slot name="action" />
    </header>
    <slot name="picture" />
    <div class="flex min-w-0 flex-col gap-2 border-t border-default px-4 pt-2.5 pb-3.5 md:gap-3.5 md:border-t-0 md:border-l md:p-5">
      <slot name="progress" />
      <div
        ref="words"
        class="min-h-0 flex-1 overflow-y-auto overscroll-contain leading-[1.4]"
        :class="{ 'mask-b-from-[calc(100%-44px)]': hasMore }"
      >
        <slot />
      </div>
      <LessonMoreBelow
        v-if="hasMore"
        @click="showMore"
      />
      <nav
        class="flex gap-2 *:flex-1"
        aria-label="Lesson"
      >
        <slot name="nav" />
      </nav>
    </div>
  </section>
</template>
