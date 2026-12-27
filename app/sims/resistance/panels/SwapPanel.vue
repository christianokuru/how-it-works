<script setup lang="ts">
import BulbReadings from '../../electricity/BulbReadings.vue'
import { useLab } from '../lab'
import MetalRow from './MetalRow.vue'

const emit = defineEmits<{ tapped: [] }>()
const { readings } = useLab()
</script>

<template>
  <div>
    <MetalRow
      :metals="['copper', 'nichrome']"
      @tapped="emit('tapped')"
    />
    <BulbReadings
      class="mt-2"
      v-bind="readings"
    />
  </div>
</template>
