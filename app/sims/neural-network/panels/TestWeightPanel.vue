<script setup lang="ts">
import { decimal, percent } from '../../core/text'
import { chancesOf, guessOf } from '../engine'
import { useLab } from '../lab'

const DIGIT = 3
const STEP = 0.1
const lab = useLab()
const { selected, chances, untrainedRun, weights } = lab

const before = computed(() => chancesOf(untrainedRun.value)[DIGIT]!)
const change = computed(() => chances.value[DIGIT]! - before.value)
const unchanged = computed(() => Math.abs(change.value) < 1e-6)
const otherAnswer = computed(() => selected.value.neuron === DIGIT ? guessOf(untrainedRun.value) : DIGIT)

const tryOther = () => {
  lab.changedWeights.value = null
  selected.value = { layer: 2, neuron: otherAnswer.value }
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <LessonPanelsBigNumber note="this weight">
        {{ decimal(weights[lab.testedWeight()]!) }}
      </LessonPanelsBigNumber>
      <LessonPanelsBigNumber
        note="what 3 gets"
        :class="{ 'text-primary': !unchanged && change > 0, 'text-error': !unchanged && change < 0 }"
      >
        {{ percent(before, 1) }}{{ unchanged ? '' : ` → ${percent(before + change, 1)}` }}
      </LessonPanelsBigNumber>
    </div>
    <p
      class="mt-1.5 mb-2 min-h-5.5"
      role="status"
    >
      <template v-if="unchanged">
        Tap Raise or Lower.
      </template>
      <template v-else-if="change > 0">
        <b class="text-primary">Better.</b> So this weight should go this way.
      </template>
      <template v-else>
        <b class="text-error">Worse.</b> So this weight should go the other way.
      </template>
    </p>
    <div class="flex gap-2 *:flex-1">
      <LessonButton @click="lab.nudgeWeight(-STEP)">
        Lower
      </LessonButton>
      <LessonButton @click="lab.nudgeWeight(STEP)">
        Raise
      </LessonButton>
      <LessonButton @click="tryOther">
        Try answer {{ otherAnswer }}
      </LessonButton>
    </div>
  </div>
</template>
