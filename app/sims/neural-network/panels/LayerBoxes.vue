<script setup lang="ts">
import { useLab } from '../lab'

/** The 48 numbers layer 1 sends, one box per neuron. Brighter means bigger. */
const { pickable = false } = defineProps<{ pickable?: boolean }>()
const emit = defineEmits<{ pick: [neuron: number] }>()

const { run, pickedNeuron } = useLab()
const boxes = computed(() => {
  const sent = run.value.outputs[1]!
  const biggest = Math.max(...sent)
  return Array.from(sent, value => ({ backgroundColor: `color-mix(in srgb, var(--color-electric-400) ${value / biggest * 100}%, var(--color-steel-900))` }))
})
</script>

<template>
  <div class="grid max-w-[330px] grid-cols-[repeat(12,minmax(0,1fr))] gap-[3px]">
    <component
      :is="pickable ? 'button' : 'span'"
      v-for="(style, neuron) in boxes"
      :key="neuron"
      :type="pickable ? 'button' : undefined"
      :aria-label="pickable ? `Neuron ${neuron + 1}` : undefined"
      :aria-pressed="pickable ? neuron === pickedNeuron : undefined"
      class="aspect-[1.25] rounded-[3px] aria-pressed:outline-2 aria-pressed:outline-warning"
      :class="{ 'cursor-pointer': pickable }"
      :style="style"
      @click="pickable && emit('pick', neuron)"
    />
  </div>
</template>
