<script setup lang="ts">
/** The words of one stop. The text may hold simple markup, and only ever comes from this repo. */
defineProps<{ title: string, text: string }>()
</script>

<template>
  <div aria-live="polite">
    <h2 class="mb-1 text-xl leading-tight font-semibold text-highlighted md:text-[26px]">
      {{ title }}
    </h2>
    <!-- eslint-disable-next-line vue/no-v-html -->
    <p v-html="text" />
  </div>
</template>
