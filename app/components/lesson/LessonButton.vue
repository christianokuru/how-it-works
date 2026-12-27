<script setup lang="ts">
/** main: the next thing to do. gold: explains why. */
const { look = 'plain', pressed = undefined, to = undefined } = defineProps<{ look?: 'plain' | 'main' | 'gold', pressed?: boolean, to?: string }>()

const looks = {
  plain: { color: 'neutral', variant: 'outline' },
  main: { color: 'primary', variant: 'solid' },
  gold: { color: 'warning', variant: 'outline' },
} as const
</script>

<template>
  <UButton
    v-bind="looks[look]"
    :to="to"
    :aria-pressed="pressed"
    class="bg-muted px-2 text-[15px] disabled:opacity-40 aria-pressed:bg-electric-900 aria-pressed:ring-2 aria-pressed:ring-primary"
    :class="{ 'bg-primary': look === 'main', 'aria-expanded:bg-warning aria-expanded:text-gold-950': look === 'gold' }"
  >
    <slot />
  </UButton>
</template>
