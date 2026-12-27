<script setup lang="ts">
/** One row: a name, a bar and a percentage. */
const { share, name = undefined, colour = 'bg-primary' } = defineProps<{ share: number, name?: string, colour?: string }>()
</script>

<template>
  <div class="flex items-center gap-2 text-[15px] leading-[21px]">
    <span
      v-if="name"
      class="shrink-0 whitespace-nowrap"
    >{{ name }}</span>
    <span class="flex-1">
      <span
        class="block h-[7px] min-w-px rounded"
        :class="colour"
        :style="{ width: `${Math.max(1, share * 100)}%` }"
      />
    </span>
    <span class="w-11 shrink-0 text-right">{{ Math.round(share * 100) }}%</span>
  </div>
</template>
