<script setup lang="ts">
import { useLab } from '../lab'
import MagnetSlider from './MagnetSlider.vue'
import PullRows from './PullRows.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { guess } = lab
const metal = computed({ get: () => lab.things.value, set: next => lab.use(next) })
const metals = [{ value: 'iron', name: 'Iron' }, { value: 'copper', name: 'Copper' }, { value: 'aluminium', name: 'Aluminium' }] as const
</script>

<template>
  <div>
    <LessonPanelsGuessRow
      v-model="guess"
      :options="[{ value: 'all', name: 'All three' }, { value: 'iron', name: 'Only the iron one' }]"
      right="iron"
      @guessed="emit('tapped')"
    />
    <template v-if="guess !== null">
      <LessonPanelsChoiceRow
        v-model="metal"
        class="mt-1.5"
        :options="metals"
      />
      <MagnetSlider />
      <PullRows />
    </template>
  </div>
</template>
