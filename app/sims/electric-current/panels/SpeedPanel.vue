<script setup lang="ts">
import { driftSpeed, WIRE } from '../../electricity/engine'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const real = computed({
  get: () => lab.realSpeed.value,
  set(on) {
    lab.realSpeed.value = on
    emit('tapped')
  },
})

const HOURS = 13
const hours = ref(1)
const metres = computed(() => driftSpeed(lab.flow.value.current) * hours.value * 3600)
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="real"
      :options="[{ value: false, name: 'Easy to see' }, { value: true, name: 'Real speed' }]"
    />
    <p
      class="mt-1.5 text-[15px]"
      role="status"
    >
      {{ real ? 'Next to their darting, the real drift is far too slow to see. But it’s there.' : 'Sped up billions of times.' }}
    </p>
    <LessonPanelsSliderRow
      v-model="hours"
      name="Wait"
      :min="1"
      :max="HOURS"
      :step="1"
      :shown="hours === 1 ? '1 hour' : `${hours} hours`"
    />
    <LessonPanelsShareBar
      name="Round the loop"
      :share="Math.min(1, metres / WIRE.length)"
      colour="bg-warning"
    />
  </div>
</template>
