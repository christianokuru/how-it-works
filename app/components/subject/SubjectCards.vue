<script setup lang="ts">
import { pathOf, readyIn } from '#shared/subjects'
import type { Subject } from '#shared/types'

defineProps<{ subjects: readonly Subject[] }>()

const statusOf = (subject: Subject) => {
  const ready = readyIn(subject.topics).length
  if (!ready) return 'Lessons coming soon'
  return ready === 1 ? '1 lesson open' : `${ready} lessons open`
}
</script>

<template>
  <ul class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <li
      v-for="subject in subjects"
      :key="subject.slug"
      class="relative flex flex-col rounded-2xl border border-default bg-muted p-4 hover:border-accented has-focus-visible:border-primary"
    >
      <UIcon
        :name="subject.icon"
        class="mb-4 size-8 text-primary"
      />
      <h2 class="text-lg leading-snug font-semibold text-highlighted">
        <NuxtLink
          :to="pathOf.subject(subject)"
          class="outline-none after:absolute after:inset-0"
        >{{ subject.title }}</NuxtLink>
      </h2>
      <p class="mt-1 mb-4 text-sm text-muted">
        {{ subject.summary }}
      </p>
      <p
        class="mt-auto text-sm"
        :class="readyIn(subject.topics).length ? 'text-primary' : 'text-muted'"
      >
        {{ statusOf(subject) }}
      </p>
    </li>
  </ul>
</template>
