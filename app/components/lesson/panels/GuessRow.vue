<script setup lang="ts">
/** Two answers to choose from. After the guess it says whether it was right. */
const { options, right } = defineProps<{ options: readonly { value: string, name: string }[], right: string }>()
const emit = defineEmits<{ guessed: [] }>()
const guess = defineModel<string | null>({ required: true })
watch(guess, now => now !== null && emit('guessed'))
</script>

<template>
  <LessonPanelsChoiceRow
    v-if="guess === null"
    v-model="guess"
    :options="options"
  />
  <p
    v-else
    class="font-semibold"
    role="status"
  >
    <span
      v-if="guess === right"
      class="text-primary"
    >You guessed it.</span>
    <span
      v-else
      class="text-warning"
    >Not this time. Look again.</span>
  </p>
</template>
