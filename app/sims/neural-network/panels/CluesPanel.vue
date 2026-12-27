<script setup lang="ts">
import { decimal, signColour } from '../../core/text'
import { partsOf } from '../engine'
import { byEffect, partsOfSelected } from '../facts'
import { useLab } from '../lab'

const lab = useLab()
const { weights, run, total } = lab
const clues = computed(() => byEffect(partsOfSelected(lab)).slice(0, 3).map(part => ({
  ...part,
  pattern: partsOf(weights.value, run.value, 0, part.from).map(({ weight }) => weight),
})))
</script>

<template>
  <div>
    <div class="grid grid-cols-3 gap-2.5 text-[13px] leading-tight text-muted">
      <div
        v-for="clue in clues"
        :key="clue.from"
      >
        <LessonPanelsPixelGrid
          :values="clue.pattern"
          kind="weights"
          class="mb-0.5 w-full max-w-[70px]"
        />
        Neuron {{ clue.from + 1 }}<br>
        {{ decimal(clue.input) }} × {{ decimal(clue.weight) }}<br>
        <span :class="signColour(clue.product)">= {{ decimal(clue.product) }}</span>
      </div>
    </div>
    <p class="mt-2">
      All 48 added up: <b :class="signColour(total)">{{ decimal(total) }}</b>. {{ total > 0 ? 'It fires.' : 'It stays quiet.' }}
    </p>
  </div>
</template>
