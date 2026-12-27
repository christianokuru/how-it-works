<script setup lang="ts">
import { SOCKET_SLOWER, useLab } from '../lab'
import LiveGraph from './LiveGraph.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const socket = computed({
  get: () => lab.socket.value,
  set(on) {
    lab.plugIn(on)
    emit('tapped')
  },
})
const lines = [
  { name: 'The push', of: 'push', colour: 'text-highlighted' },
  { name: 'Where the crowd is', of: 'crowd', colour: 'text-primary', thick: true },
] as const
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="socket"
      :options="[{ value: false, name: 'Battery' }, { value: true, name: 'Socket' }]"
    />
    <LiveGraph
      class="mt-1.5"
      :lines="lines"
      :reach="2"
      label="The push, and how far the crowd of electrons has moved"
    />
    <p class="mt-1 text-[13px] text-muted">
      {{ socket ? `The swapping is slowed down ${SOCKET_SLOWER} times. We kept the push at a safe 3 V.` : 'One steady push, one steady drift.' }}
    </p>
  </div>
</template>
