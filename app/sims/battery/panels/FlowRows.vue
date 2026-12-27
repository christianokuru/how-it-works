<script setup lang="ts">
import { useLab } from '../lab'

/** What moved in the last few seconds of the picture. */
const { pace, volts } = useLab()
const net = (side: 'minus' | 'plus') => {
  const { left, landed } = pace.value
  return side === 'minus' ? left.minus - landed.minus : landed.plus - left.plus
}
/** A plate swaps a few atoms all the time, so a net count can be just below zero. */
const shown = (count: number) => `${count < 0 ? '−' : ''}${Math.abs(count)}`
</script>

<template>
  <div class="grid gap-0.5 text-[15px]">
    <LessonPanelsSumRow name="Electrons through the wire">
      <b class="text-primary">{{ shown(Math.round(pace.wire)) }}</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow name="Zinc atoms used up">
      <b>{{ shown(net('minus')) }}</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow name="Copper ions landed">
      <b>{{ shown(net('plus')) }}</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow name="Push between the plates">
      <b>{{ volts.toFixed(2) }} V</b>
    </LessonPanelsSumRow>
    <p class="text-[13px] text-muted">
      Counted over the last 8 seconds of this picture.
    </p>
  </div>
</template>
