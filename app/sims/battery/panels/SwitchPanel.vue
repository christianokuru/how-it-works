<script setup lang="ts">
import BulbReadings from '../../electricity/BulbReadings.vue'
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { closed, readings } = lab
const flip = () => {
  lab.flipSwitch()
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonButton
      class="w-full"
      :pressed="closed"
      @click="flip"
    >
      {{ closed ? 'Open the switch' : 'Close the switch' }}
    </LessonButton>
    <BulbReadings
      class="mt-2"
      v-bind="readings"
    />
  </div>
</template>
