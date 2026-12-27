<script setup lang="ts">
import { useLab } from '../lab'

/** The two plates, and the push between them. All of it is read from the moving picture. */
const { extra, missing, volts } = useLab()
</script>

<template>
  <div class="grid gap-0.5 text-[15px]">
    <LessonPanelsSumRow name="Extra electrons on the zinc">
      <b>{{ extra }}</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow name="Missing on the copper">
      <b>{{ missing }}</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow name="Push between them">
      <b class="text-primary">{{ volts.toFixed(2) }} V</b>
    </LessonPanelsSumRow>
  </div>
</template>
