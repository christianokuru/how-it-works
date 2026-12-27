<script setup lang="ts">
import { ohms } from '../../electricity/units'
import { useLab } from '../lab'
import AreaRow from './AreaRow.vue'
import LengthSlider from './LengthSlider.vue'

const WANTED = 20
const emit = defineEmits<{ tapped: [] }>()
const { resistance } = useLab()
const isBuilt = computed(() => Math.abs(resistance.value - WANTED) < 0.01)
const options = [{ value: 'thin', name: 'Half area' }, { value: 'middle', name: 'Normal' }, { value: 'thick', name: 'Double' }] as const
</script>

<template>
  <div>
    <LengthSlider @tapped="emit('tapped')" />
    <AreaRow
      :options="options"
      @tapped="emit('tapped')"
    />
    <p
      class="mt-2 text-[17px] font-semibold"
      role="status"
    >
      Your wire: {{ ohms(resistance) }}
      <span
        v-if="isBuilt"
        class="text-primary"
      >That’s it! Can you find the other way?</span>
      <span
        v-else
        class="text-muted"
      >{{ resistance < WANTED ? 'You need more.' : 'That’s too much.' }}</span>
    </p>
  </div>
</template>
