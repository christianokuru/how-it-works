<script setup lang="ts">
import { useLab } from '../lab'
import { newtons } from '../units'
import MagnetSlider from './MagnetSlider.vue'

const emit = defineEmits<{ tapped: [] }>()
const { nail } = useLab()
</script>

<template>
  <div>
    <MagnetSlider @tapped="emit('tapped')" />
    <div class="grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Pull on the near end">
        <b>{{ newtons(nail.pull) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Push on the far end">
        <b class="text-error">−{{ newtons(nail.push) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Left over: a pull of">
        <b class="text-primary">{{ newtons(nail.pull - nail.push) }}</b>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
