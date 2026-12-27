<script setup lang="ts">
import { percent } from '../../core/text'
import { brightnessOf } from '../engine'
import { amps, celsius, twoCells, volts } from '../facts'
import { useLab } from '../lab'

const { push, flow, temperature } = useLab()
/** How bright it looks next to the same bulb with two cells. */
const brightness = computed(() => Math.min(1, brightnessOf(temperature.value) / brightnessOf(twoCells.temperature)))
</script>

<template>
  <div class="grid grid-cols-4 gap-2 text-center text-[17px] font-semibold *:min-w-0">
    <span>{{ volts(push) }}<small class="block text-[13px] font-normal text-muted">push</small></span>
    <span>{{ amps(flow.current) }}<small class="block text-[13px] font-normal text-muted">current</small></span>
    <span>{{ celsius(temperature) }}<small class="block text-[13px] font-normal text-muted">bulb’s wire</small></span>
    <span>{{ percent(brightness) }}<small class="block text-[13px] font-normal text-muted">brightness</small></span>
  </div>
</template>
