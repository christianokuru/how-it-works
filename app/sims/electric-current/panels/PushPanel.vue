<script setup lang="ts">
import { useLab } from '../lab'
import LiveGraph from './LiveGraph.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const push = computed({
  get: () => lab.closed.value,
  set(on) {
    lab.closed.value = on
    emit('tapped')
  },
})
const moved = computed(() => Math.round(lab.history.value.at(-1)?.crowd ?? 0))
const lines = [
  { name: 'The whole crowd', of: 'crowd', colour: 'text-primary', thick: true },
  { name: 'Your gold one', of: 'one', colour: 'text-warning' },
] as const
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="push"
      :options="[{ value: false, name: 'Push off' }, { value: true, name: 'Push on' }]"
    />
    <p class="mt-1.5 text-[15px]">
      The crowd has shifted by <b class="text-primary">{{ Math.abs(moved) }} {{ Math.abs(moved) === 1 ? 'atom' : 'atoms' }}</b>.
    </p>
    <LiveGraph
      :lines="lines"
      label="How far the electrons have moved along the wire"
    />
  </div>
</template>
