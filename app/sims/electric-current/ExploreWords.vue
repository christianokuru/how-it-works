<script setup lang="ts">
import type { Cell } from '../electricity/engine'
import { SOCKET_SLOWER, useLab } from './lab'
import BulbReadings from '../electricity/BulbReadings.vue'

const { depth } = defineProps<{ depth: number }>()
const lab = useLab()
const { closed, cells, socket, push, volts } = lab

const count = computed({
  get: () => cells.value.length,
  set: next => cells.value = next === 1 ? cells.value.slice(0, 1) : [cells.value[0]!, 1],
})
const turnLast = () => {
  const turned = [...cells.value]
  turned.push(-turned.pop()! as Cell)
  cells.value = turned
}

const title = computed(() => volts.value === 0 ? 'The bulb is off' : 'The bulb is on')
const texts = [
  () => 'Change anything and watch. Tap the wire to go inside it. Our cells never go flat, and they can give any current. Real ones can’t.',
  () => 'Tap any electron to follow it. The drift is sped up billions of times.',
  () => 'You’re next to one electron. Between the bumps it flies straight.',
]
const text = computed(() => {
  if (!closed.value) return 'The switch is open, so there’s no full loop.'
  if (push.value === 0) return 'The cells push against each other: 1.5 V − 1.5 V = 0 V.'
  if (socket.value) return `This push swaps direction like a socket’s, but at a safe 3 V. It’s slowed down ${SOCKET_SLOWER} times.`
  return texts[depth]!()
})
</script>

<template>
  <div>
    <LessonText
      :title="title"
      :text="text"
    />
    <BulbReadings
      class="mt-2"
      v-bind="lab.readings.value"
    />
    <div class="mt-2 grid grid-cols-2 gap-2">
      <LessonButton
        :pressed="closed"
        @click="lab.flipSwitch()"
      >
        {{ closed ? 'Open the switch' : 'Close the switch' }}
      </LessonButton>
      <LessonButton
        :pressed="socket"
        @click="lab.plugIn(!socket)"
      >
        {{ socket ? 'Use the battery' : 'Use AC' }}
      </LessonButton>
      <LessonButton
        :disabled="socket"
        @click="count = count === 1 ? 2 : 1"
      >
        {{ count === 1 ? 'Add a cell' : 'Take a cell out' }}
      </LessonButton>
      <LessonButton
        :disabled="socket"
        @click="turnLast"
      >
        Turn a cell round
      </LessonButton>
    </div>
  </div>
</template>
