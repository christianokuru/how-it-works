<script setup lang="ts">
import { amps, celsius } from '../../electricity/units'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { flow, temperature } = lab
const thin = computed({
  get: () => lab.view.value === 'bulb',
  set(inside) {
    lab.goInsideBulb(inside)
    emit('tapped')
  },
})
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="thin"
      :options="[{ value: false, name: 'Copper wire' }, { value: true, name: 'Bulb’s thin wire' }]"
    />
    <div class="mt-1.5 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Current">
        <b>{{ amps(flow.current) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow :name="thin ? 'Heat made each second' : 'Heat made each second, in all the copper'">
        <b>{{ thin ? flow.bulbHeat.toFixed(2) : flow.wireHeat.toFixed(4) }} J</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Temperature">
        <b>{{ thin ? celsius(temperature) : 'about 20 °C' }}</b>
      </LessonPanelsSumRow>
    </div>
    <p class="mt-1 text-[13px] text-muted">
      {{ thin ? 'The real drift here is far faster still than we can show.' : 'Same current, plenty of room.' }}
    </p>
  </div>
</template>
