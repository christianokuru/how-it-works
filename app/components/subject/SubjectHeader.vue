<script setup lang="ts">
/** The top of a subject or topic page: the way back, the title and one line. */
defineProps<{ title: string, back: { to: string, name: string } }>()
</script>

<template>
  <header class="mb-7">
    <NuxtLink
      :to="back.to"
      class="-ml-1 inline-flex min-h-11 items-center gap-1.5 pr-3 text-muted hover:text-default"
    >
      <UIcon
        name="i-lucide-arrow-left"
        class="size-4.5"
      />
      {{ back.name }}
    </NuxtLink>
    <h1 class="mt-1 text-3xl leading-tight font-semibold text-highlighted sm:text-4xl">
      {{ title }}
    </h1>
    <p class="mt-2 max-w-prose text-toned">
      <slot />
    </p>
  </header>
</template>
