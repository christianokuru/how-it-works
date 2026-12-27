<script setup lang="ts">
import { percent } from '../core/text'
import { BULB, brightnessOf, steadyFlow } from './engine'
import { amps, celsius, volts } from './units'

/** The push, the current, and what they do to the bulb. */
const { push, current, temperature } = defineProps<{ push: number, current: number, temperature: number }>()

const fullBrightness = brightnessOf(steadyFlow(BULB.volts).temperature)
/** How bright it looks next to the same bulb with two cells and nothing in the way. */
const brightness = computed(() => Math.min(1, brightnessOf(temperature) / fullBrightness))
</script>

<template>
  <div class="grid grid-cols-4 gap-2 text-center text-[17px] font-semibold *:min-w-0">
    <span>{{ volts(push) }}<small class="block text-[13px] font-normal text-muted">push</small></span>
    <span>{{ amps(current) }}<small class="block text-[13px] font-normal text-muted">current</small></span>
    <span>{{ celsius(temperature) }}<small class="block text-[13px] font-normal text-muted">bulb’s wire</small></span>
    <span>{{ percent(brightness) }}<small class="block text-[13px] font-normal text-muted">brightness</small></span>
  </div>
</template>
