<script setup lang="ts">
import { useLab } from '../lab'

/** What the drawn electrons are doing. It's counted in the picture, not looked up. */
const { bumps, drift } = useLab()
</script>

<template>
  <div class="grid gap-0.5 text-[15px]">
    <LessonPanelsSumRow name="Bumps for each electron">
      <b>{{ (bumps * 10).toFixed(0) }} in 10 seconds</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow name="Drift">
      <b class="text-primary">{{ drift.toFixed(1) }} atoms a second</b>
    </LessonPanelsSumRow>
  </div>
</template>
