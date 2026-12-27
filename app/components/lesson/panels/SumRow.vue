<script setup lang="ts">
/** One line of a sum: where a number came from, and what it adds. */
defineProps<{ name: string, faint?: boolean }>()
</script>

<template>
  <div
    class="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5"
    :class="{ 'text-muted': faint }"
  >
    <span>{{ name }}</span>
    <span><slot /></span>
  </div>
</template>
