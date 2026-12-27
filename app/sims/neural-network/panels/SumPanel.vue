<script setup lang="ts">
import { decimal, signColour } from '../../core/text'
import { byEffect, partsOfSelected } from '../facts'
import { FIRST_NEURON, useLab } from '../lab'

/** The biggest parts of one neuron's sum, then everything else, then the total. */
const lab = useLab()
const { selected, total } = lab
const isAnswer = computed(() => selected.value.layer === 2)
const all = computed(() => partsOfSelected(lab))

const shown = computed(() => {
  const top = byEffect(all.value).slice(0, 3)
  // The neuron we went inside is always listed, because the text talks about it.
  const followed = all.value[FIRST_NEURON.neuron]!
  return isAnswer.value || top.includes(followed) ? top : [...top, followed]
})
const rest = computed(() => total.value - shown.value.reduce((sum, part) => sum + part.product, 0))

const nameOf = ({ from, input }: { from: number, input: number }) =>
  isAnswer.value ? `Layer 2, neuron ${from + 1}` : `Neuron ${from + 1}${input ? '' : ' (quiet)'}`
</script>

<template>
  <div class="grid gap-0.5 text-[15px]">
    <LessonPanelsSumRow
      name="Sent by"
      faint
      class="text-[13px]"
    >
      number × weight = result
    </LessonPanelsSumRow>
    <LessonPanelsSumRow
      v-for="part in shown"
      :key="part.from"
      :name="nameOf(part)"
    >
      {{ decimal(part.input) }} × {{ decimal(part.weight) }} = <b :class="{ [signColour(part.product)]: part.product }">{{ decimal(part.product) }}</b>
    </LessonPanelsSumRow>
    <LessonPanelsSumRow
      :name="`The other ${all.length - shown.length} and the bias`"
      faint
    >
      {{ decimal(rest) }}
    </LessonPanelsSumRow>
    <LessonPanelsSumRow :name="isAnswer ? `Total for ${selected.neuron}` : 'Total'">
      <b :class="signColour(total)">{{ decimal(total) }}{{ isAnswer ? '' : total > 0 ? ', so it fires' : ', so it stays quiet' }}</b>
    </LessonPanelsSumRow>
  </div>
</template>
