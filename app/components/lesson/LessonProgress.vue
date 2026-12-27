<script setup lang="ts">
defineProps<{ step: number, steps: number }>()
</script>

<template>
  <div class="flex items-center gap-1">
    <span
      v-for="index in steps"
      :key="index"
      class="h-[3px] flex-1 rounded-xs"
      :class="index <= step ? 'bg-primary' : 'bg-accented'"
      aria-hidden="true"
    />
    <span class="ml-1.5 text-[13px] leading-[3px] whitespace-nowrap text-muted">{{ step }} of {{ steps }}</span>
  </div>
</template>
