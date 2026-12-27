<script setup lang="ts">
import { amps, ohms } from '../../electricity/units'
import { useLab } from '../lab'
import AreaRow from './AreaRow.vue'

const emit = defineEmits<{ tapped: [] }>()
const { crowd, drift, flow, resistance } = useLab()
const options = [{ value: 'middle', name: 'Normal' }, { value: 'thick', name: 'Double area' }] as const
</script>

<template>
  <div>
    <AreaRow
      :options="options"
      @tapped="emit('tapped')"
    />
    <div class="mt-1.5 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Electrons in the picture">
        <b>{{ crowd.electrons.length }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Drift">
        <b>{{ drift.toFixed(1) }} atoms a second</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Current from 1.5 V">
        <b>{{ amps(flow.current) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Resistance of 1 metre">
        <b class="text-primary">{{ ohms(resistance) }}</b>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
