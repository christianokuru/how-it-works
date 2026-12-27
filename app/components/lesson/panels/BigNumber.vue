<script setup lang="ts">
/** A number you are meant to notice, with a few words under it. */
defineProps<{ note: string }>()
</script>

<template>
  <span class="text-center text-[clamp(20px,6vw,26px)] font-semibold">
    <slot />
    <small class="block text-[13px] font-normal text-muted">{{ note }}</small>
  </span>
</template>
