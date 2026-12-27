<script setup lang="ts">
import { useLab } from '../lab'
import CurrentGraph from './CurrentGraph.vue'
import OhmsSum from './OhmsSum.vue'
import PushSlider from './PushSlider.vue'

const emit = defineEmits<{ tapped: [] }>()
const { push, flow, furthest, resistance } = useLab()
const lines = computed(() => [{ name: 'Nichrome wire', at: (volts: number) => volts / resistance.value, colour: 'text-primary', until: furthest.value }])
</script>

<template>
  <div>
    <PushSlider
      :min="0.5"
      :max="4.5"
      @tapped="emit('tapped')"
    />
    <OhmsSum />
    <CurrentGraph
      class="mt-2"
      :lines="lines"
      :now="{ push, current: flow.current }"
      :volts="4.5"
      :amperes="0.5"
      label="A graph of the current against the push. It is a straight line through zero."
    />
  </div>
</template>
