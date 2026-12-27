<script setup lang="ts">
import { decimal, signColour } from '../../core/text'
import { followedPart, partsOfSelected } from '../facts'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const part = computed(() => followedPart(lab))
const nothing = computed(() => Math.abs(part.value.product) < 0.005)
const colour = computed(() => signColour(part.value.product))

/** The input that adds the most, and the one that takes away the most. */
const examples = computed(() => {
  const sorted = partsOfSelected(lab).sort((a, b) => b.product - a.product)
  return [
    { name: 'Positive', colour: 'text-primary', pixel: sorted[0]!.from },
    { name: 'Negative', colour: 'text-error', pixel: sorted.at(-1)!.from },
  ]
})

const follow = (pixel: number) => {
  lab.input.value = pixel
  emit('tapped')
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[clamp(20px,6vw,26px)] font-semibold">
      <LessonPanelsBigNumber note="pixel">
        {{ decimal(part.input) }}
      </LessonPanelsBigNumber>
      ×
      <LessonPanelsBigNumber note="weight">
        {{ decimal(part.weight) }}
      </LessonPanelsBigNumber>
      =
      <LessonPanelsBigNumber
        :note="nothing ? 'zero, no signal' : part.product < 0 ? 'negative, so red' : 'positive, so blue'"
        :class="colour"
      >
        {{ decimal(part.product) }}
      </LessonPanelsBigNumber>
    </div>
    <p class="mt-1.5">
      <template v-if="nothing">
        This pixel is black, so it changes nothing.
      </template>
      <template v-else-if="part.product > 0">
        <span class="text-primary">Good news.</span> The neuron is more likely to fire.
      </template>
      <template v-else>
        <span class="text-error">Bad news.</span> The neuron is less likely to fire.
      </template>
    </p>
    <div class="mt-2.5 flex gap-2">
      <LessonButton
        v-for="example in examples"
        :key="example.name"
        class="flex-1"
        :class="example.colour"
        :pressed="example.pixel === lab.input.value"
        @click="follow(example.pixel)"
      >
        {{ example.name }}
      </LessonButton>
    </div>
  </div>
</template>
