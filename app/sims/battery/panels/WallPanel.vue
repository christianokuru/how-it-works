<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { guess, pace } = lab
const answers = [{ value: 'same', name: 'It keeps going' }, { value: 'dies', name: 'It dies out' }]
const open = computed({ get: () => lab.open.value, set: next => lab.join({ open: next }) })
const show = () => {
  open.value = false
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="answers"
      right="dies"
      @guessed="show"
    />
    <LessonPanelsChoiceRow
      v-if="guess !== null"
      v-model="open"
      class="my-1.5"
      :options="[{ value: true, name: 'Clay wall' }, { value: false, name: 'Glass wall' }]"
    />
    <div class="mt-1 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Electrons through the wire">
        <b class="text-primary">{{ Math.round(Math.abs(pace.wire)) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Ions through the wall">
        <b>{{ pace.crossed }}</b>
      </LessonPanelsSumRow>
      <p class="text-[13px] text-muted">
        Counted over the last 8 seconds. Give the glass wall some time.
      </p>
    </div>
  </div>
</template>
