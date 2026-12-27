<script setup lang="ts">
import { firstReady, pathOf } from '#shared/subjects'

/** Shown where nothing can be opened yet, so nobody reaches a dead end. */
</script>

<template>
  <aside class="mt-8 rounded-2xl border border-default bg-muted p-4 sm:p-5">
    <h2 class="font-semibold text-highlighted">
      These lessons aren’t ready yet
    </h2>
    <p class="mt-1 max-w-prose text-muted">
      We build them one at a time, because each one is a real simulation. To feel what a lesson is like, try one that’s open.
    </p>
    <UButton
      :to="pathOf.lesson(firstReady)"
      class="mt-4"
    >
      {{ firstReady.title }}
    </UButton>
  </aside>
</template>
