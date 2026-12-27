<script setup lang="ts">
import { roughly } from '../../electricity/units'
import { toCelsius } from '../../electricity/engine'
import { CABLE, HEATER } from '../heater'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { guess } = lab
const answers = [{ value: 'cable', name: 'The cable' }, { value: 'wire', name: 'The heater’s wire' }]
const place = computed({ get: () => lab.inHeater.value, set: next => lab.goInsideHeater(next) })
const show = () => {
  place.value = true
  emit('tapped')
}
const seen = computed(() => place.value
  ? { resistance: `${HEATER.resistance.toFixed(1)} Ω`, watts: HEATER.watts, heat: `glows at about ${roughly(toCelsius(HEATER.temperature), 100)} °C` }
  : { resistance: `${CABLE.resistance.toFixed(2)} Ω`, watts: CABLE.watts, heat: 'stays cool' })
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="answers"
      right="wire"
      @guessed="show"
    />
    <template v-if="guess !== null">
      <LessonPanelsChoiceRow
        v-model="place"
        class="mt-1.5"
        :options="[{ value: false, name: 'Inside the cable' }, { value: true, name: 'Inside the heater' }]"
      />
      <p class="mt-1.5 text-[15px]">
        {{ HEATER.current.toFixed(2) }}² × {{ seen.resistance }} = <b class="text-primary">{{ seen.watts < 10 ? seen.watts.toFixed(1) : seen.watts.toLocaleString('en-GB') }} W</b>. It {{ seen.heat }}.
        <template v-if="place">
          This wire is thinner than the cable, so electrons must drift faster to carry the same current.
        </template>
      </p>
    </template>
  </div>
</template>
