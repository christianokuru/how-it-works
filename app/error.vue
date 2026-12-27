<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: () => missing.value ? 'Page not found' : 'Something went wrong', robots: 'noindex' })
</script>

<template>
  <UApp>
    <main class="grid min-h-dvh place-content-center gap-4 px-6 text-center">
      <h1 class="text-3xl font-semibold text-highlighted">
        {{ missing ? 'This page doesn’t exist' : 'Something went wrong' }}
      </h1>
      <p class="max-w-md text-toned">
        {{ missing ? 'The link may be old, or the lesson isn’t ready yet.' : 'Reload the page. If it keeps happening, come back a little later.' }}
      </p>
      <UButton
        class="mx-auto"
        @click="clearError({ redirect: '/subjects' })"
      >
        See all subjects
      </UButton>
    </main>
  </UApp>
</template>
