<script setup lang="ts">
import { useLab } from '../lab'
import MagnetSlider from './MagnetSlider.vue'
import PullRows from './PullRows.vue'

const emit = defineEmits<{ tapped: [] }>()
const { same } = useLab()
watch(same, () => emit('tapped'))
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="same"
      :options="[{ value: false, name: 'North to south' }, { value: true, name: 'North to north' }]"
    />
    <MagnetSlider @tapped="emit('tapped')" />
    <PullRows />
  </div>
</template>
