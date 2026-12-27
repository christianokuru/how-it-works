<script setup lang="ts">
import { percent } from '../../core/text'
import { shakeOf, toKelvin } from '../../electricity/engine'
import { celsiusOf } from '../../electricity/units'
import { useLab } from '../lab'

/** Copper melts at 1,085 °C, so the slider stops before it. */
const HOTTEST = 1000
const emit = defineEmits<{ tapped: [] }>()
const { copperHeat } = useLab()
const celsius = computed({
  get: () => celsiusOf(copperHeat.value),
  set(next) {
    copperHeat.value = toKelvin(next)
    emit('tapped')
  },
})
</script>

<template>
  <div>
    <LessonPanelsSliderRow
      v-model="celsius"
      name="Heat"
      :min="20"
      :max="HOTTEST"
      :step="20"
      :shown="`${celsius.toLocaleString('en-GB')} °C`"
    />
    <p class="text-[15px]">
      Each atom shakes about <b>{{ percent(shakeOf(copperHeat), 1) }}</b> of the way to its neighbour.
      <template v-if="celsius === HOTTEST">
        At 1,085 °C they would break out of their rows. The copper would melt.
      </template>
    </p>
  </div>
</template>
