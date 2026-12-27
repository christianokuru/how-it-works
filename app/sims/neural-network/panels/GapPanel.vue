<script setup lang="ts">
import { useLab } from '../lab'

const { chances, guess, label } = useLab()
const rows = computed(() => [label.value!, guess.value].map(digit => ({
  digit,
  target: digit === label.value ? 1 : 0,
  given: chances.value[digit]!,
})))
</script>

<template>
  <div class="grid gap-2">
    <div
      v-for="{ digit, target, given } in rows"
      :key="digit"
    >
      <b>Answer {{ digit }}</b>
      <LessonPanelsShareBar
        name="Should be"
        :share="target"
        colour="bg-warning"
        class="*:first:w-[86px]"
      />
      <LessonPanelsShareBar
        name="It gave"
        :share="given"
        class="*:first:w-[86px]"
      />
    </div>
  </div>
</template>
