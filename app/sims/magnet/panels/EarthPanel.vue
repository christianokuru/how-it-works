<script setup lang="ts">
import { compassAt, LAGOS } from '../earth'
import { useLab } from '../lab'
import { microteslas } from '../units'

const emit = defineEmits<{ tapped: [] }>()
const { latitude } = useLab()
watch(latitude, () => emit('tapped'))
const compass = computed(() => compassAt(latitude.value))
const place = computed(() => {
  const degrees = Math.abs(latitude.value)
  if (degrees === 90) return latitude.value > 0 ? 'North Pole' : 'South Pole'
  if (latitude.value === LAGOS.latitude) return 'Lagos'
  return degrees === 0 ? 'equator' : `${degrees}° ${latitude.value > 0 ? 'north' : 'south'}`
})
const pointing = computed(() => {
  const { dip } = compass.value
  if (dip > 70) return 'down into the ground'
  if (dip < -70) return 'up into the sky'
  if (Math.abs(dip) < 20) return 'north, nearly level'
  return dip > 0 ? 'north and down' : 'north and up'
})
</script>

<template>
  <div>
    <LessonPanelsSliderRow
      v-model="latitude"
      name="Compass"
      :min="-90"
      :max="90"
      :step="0.5"
      :shown="place"
    />
    <div class="grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Red end points">
        <b>{{ pointing }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Strength">
        <b class="text-primary">{{ microteslas(compass.strength) }}</b>
      </LessonPanelsSumRow>
    </div>
    <LessonButton
      class="mt-2 w-full"
      @click="latitude = LAGOS.latitude"
    >
      Go to Lagos
    </LessonButton>
  </div>
</template>
