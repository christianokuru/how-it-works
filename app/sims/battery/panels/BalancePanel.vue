<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { guess, extra, plates } = useLab()
const answers = [{ value: 'on', name: 'It goes on' }, { value: 'stops', name: 'It stops' }]
/** Counted since this stop opened. `extra` changes a few times a second, so it keeps the counts fresh. */
const start = { left: plates.left.minus, landed: plates.landed.minus }
const counts = ref({ left: 0, landed: 0 })
const refresh = () => counts.value = { left: plates.left.minus - start.left, landed: plates.landed.minus - start.landed }
watch(extra, refresh)
const show = () => {
  refresh()
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="answers"
      right="stops"
      @guessed="show"
    />
    <div
      v-if="guess !== null"
      class="mt-1.5 grid gap-0.5 text-[15px]"
    >
      <LessonPanelsSumRow name="Zinc atoms that left just now">
        <b>{{ counts.left }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Zinc ions that came back">
        <b>{{ counts.landed }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Extra electrons on the plate">
        <b class="text-primary">{{ extra }}</b>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
