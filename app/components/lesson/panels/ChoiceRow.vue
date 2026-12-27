<script setup lang="ts" generic="Value extends string | number | boolean">
/** A few buttons next to each other, where one is chosen. */
const chosen = defineModel<Value | null>({ required: true })
defineProps<{ options: readonly { value: Value, name: string }[] }>()
</script>

<template>
  <div class="flex gap-2 *:flex-1">
    <LessonButton
      v-for="{ value, name } in options"
      :key="name"
      :pressed="value === chosen"
      @click="chosen = value"
    >
      {{ name }}
    </LessonButton>
  </div>
</template>
