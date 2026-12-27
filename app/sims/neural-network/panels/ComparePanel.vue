<script setup lang="ts">
import { decimal } from '../../core/text'
import { labelOf } from '../engine'
import { FIRST_NEURON, useLab } from '../lab'

/** One clear drawing each of a 3, a 4 and a 7. */
const samples = [1202, 1050, 1007].map(index => ({ index, digit: labelOf(index) }))

const lab = useLab()
const { label, guess, run } = lab
const topStroke = computed(() => run.value.outputs[1]![FIRST_NEURON.neuron]!)

const show = (index: number) => {
  lab.showSample(index)
  lab.aim({ view: 'system', signal: [0, 3.4] }, 'all')
}
</script>

<template>
  <div>
    <div class="flex gap-2 *:flex-1">
      <LessonButton
        v-for="{ index, digit } in samples"
        :key="digit"
        :pressed="digit === label"
        @click="show(index)"
      >
        A {{ digit }}
      </LessonButton>
    </div>
    <div class="mt-2 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Our “top stroke” neuron">
        <b :class="{ 'text-primary': topStroke > 0.5 }">{{ decimal(topStroke) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow
        v-for="{ digit } in samples"
        :key="digit"
        :name="`Total for ${digit}${digit === guess ? ', the biggest' : ''}`"
        :faint="digit !== guess"
      >
        <span :class="{ 'font-bold text-primary': digit === guess }">{{ decimal(run.totals[2]![digit]!) }}</span>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
