<script setup lang="ts">
import { amps, ohms } from '../../electricity/units'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { closed, load, fullPush, pushLeft, flow, inside } = useLab()
const joined = computed({
  get: () => closed.value ? load.value : 'nothing',
  set(next) {
    closed.value = next !== 'nothing'
    load.value = next === 'wire' ? 'wire' : 'bulb'
    emit('tapped')
  },
})
const options = [{ value: 'nothing', name: 'Nothing' }, { value: 'bulb', name: 'The bulb' }, { value: 'wire', name: 'A bare wire' }] as const
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="joined"
      :options="options"
    />
    <div class="mt-1.5 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Full push, E">
        <b>{{ fullPush.toFixed(2) }} V</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow :name="`Used up inside: ${amps(flow.current)} × ${ohms(inside)}`">
        <b class="text-error">−{{ (fullPush - pushLeft).toFixed(2) }} V</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Left for the rest of the loop, V">
        <b class="text-primary">{{ pushLeft.toFixed(2) }} V</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Heat made inside the cells">
        <b>{{ (flow.current ** 2 * inside).toFixed(2) }} W</b>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
