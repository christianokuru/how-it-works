<script setup lang="ts">
import { PLATES } from '../../electricity/cell'
import type { Plate } from '../../electricity/cell'
import { useLab } from '../lab'
import MetalScale from './MetalScale.vue'

const emit = defineEmits<{ tapped: [] }>()
const { metals, cellPush } = useLab()
const options = (Object.keys(PLATES) as Plate[]).map(value => ({ value, name: PLATES[value].name }))
const plate = (index: 0 | 1) => computed({
  get: () => metals.value[index],
  set(next: Plate) {
    metals.value = index === 0 ? [next, metals.value[1]] : [metals.value[0], next]
    emit('tapped')
  },
})
const [left, right] = [plate(0), plate(1)]
</script>

<template>
  <div>
    <MetalScale
      :chosen="metals"
      :push="Math.abs(cellPush)"
    />
    <p class="mt-1 text-[15px]">
      Left plate
    </p>
    <LessonPanelsChoiceRow
      v-model="left"
      :options="options"
    />
    <p class="mt-1 text-[15px]">
      Right plate
    </p>
    <LessonPanelsChoiceRow
      v-model="right"
      :options="options"
    />
  </div>
</template>
