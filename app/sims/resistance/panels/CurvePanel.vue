<script setup lang="ts">
import { steadyFlow } from '../../electricity/engine'
import { amps, ohms } from '../../electricity/units'
import { NICHROME_METRE, useLab } from '../lab'
import CurrentGraph from './CurrentGraph.vue'
import PushSlider from './PushSlider.vue'

const emit = defineEmits<{ tapped: [] }>()
const { push, flow, furthest } = useLab()
const lines = computed(() => [
  { name: 'Bulb', at: (volts: number) => steadyFlow(volts, 0).current, colour: 'text-warning', until: furthest.value },
  { name: 'Nichrome wire', at: (volts: number) => volts / NICHROME_METRE, colour: 'text-primary', until: furthest.value },
])
</script>

<template>
  <div>
    <PushSlider
      :min="0"
      :max="3"
      @tapped="emit('tapped')"
    />
    <CurrentGraph
      :lines="lines"
      :now="{ push, current: flow.current }"
      :volts="3"
      :amperes="0.3"
      label="A graph of the current against the push. The bulb’s line bends over. The nichrome wire’s line is straight."
    />
    <p class="mt-1 text-[15px]">
      The bulb: <b>{{ amps(flow.current) }}</b>{{ push > 0 ? `, so its resistance is ${ohms(push / flow.current)}` : '' }}
    </p>
  </div>
</template>
