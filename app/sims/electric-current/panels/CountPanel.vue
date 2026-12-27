<script setup lang="ts">
import { decimal } from '../../core/text'
import { chargePassed } from '../../electricity/engine'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { counted, countingPlace, flow } = lab
const seconds = computed({
  get: () => lab.countFor.value,
  set(next) {
    lab.count(next)
    emit('tapped')
  },
})
/** A new place, so the counting starts again. */
const place = computed({
  get: () => countingPlace.value,
  set(next) {
    countingPlace.value = next
    lab.count(lab.countFor.value)
  },
})
const options = [1, 5, 10].map(value => ({ value, name: value === 1 ? '1 second' : `${value} seconds` }))
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[clamp(20px,6vw,26px)] font-semibold">
      <LessonPanelsBigNumber note="charge, Q">
        {{ decimal(chargePassed(flow.current, counted)) }} C
      </LessonPanelsBigNumber>
      ÷
      <LessonPanelsBigNumber note="time, t">
        {{ counted.toFixed(1) }} s
      </LessonPanelsBigNumber>
      =
      <LessonPanelsBigNumber
        note="current, I"
        class="text-primary"
      >
        {{ decimal(flow.current) }} A
      </LessonPanelsBigNumber>
    </div>
    <LessonPanelsChoiceRow
      v-model="seconds"
      class="mt-2"
      :options="options"
    />
    <LessonPanelsSliderRow
      v-model="place"
      name="Move the gold ring"
      :min="-4"
      :max="4"
      :step="0.1"
    />
  </div>
</template>
