<script setup lang="ts">
import { useLab } from '../lab'
import FlowRows from './FlowRows.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const wired = computed({
  get: () => lab.wired.value,
  set(next) {
    lab.join({ wired: next })
    emit('tapped')
  },
})
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="wired"
      :options="[{ value: false, name: 'No wire' }, { value: true, name: 'Join them' }]"
    />
    <FlowRows class="mt-1.5" />
  </div>
</template>
