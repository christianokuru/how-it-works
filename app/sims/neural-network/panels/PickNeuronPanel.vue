<script setup lang="ts">
import { decimal } from '../../core/text'
import { useLab } from '../lab'
import LayerBoxes from './LayerBoxes.vue'

const emit = defineEmits<{ tapped: [] }>()
const { run, pickedNeuron } = useLab()
const sent = computed(() => run.value.outputs[1]![pickedNeuron.value]!)

const pick = (neuron: number) => {
  pickedNeuron.value = neuron
  emit('tapped')
}
</script>

<template>
  <div>
    <LayerBoxes
      pickable
      @pick="pick"
    />
    <p class="mt-2">
      <template v-if="sent > 0">
        Neuron {{ pickedNeuron + 1 }} fired. It sends <b class="text-primary">{{ decimal(sent) }}</b>.
      </template>
      <template v-else>
        Neuron {{ pickedNeuron + 1 }} stayed quiet. It sends <b>0</b>.
      </template>
      <span class="text-warning">{{ ' ' }}Tap a box.</span>
    </p>
  </div>
</template>
