<script setup lang="ts">
import { percent } from '../../core/text'
import { pushMeetsAfter, pushReached } from '../../electricity/engine'
import { isPushRunning, useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { pushTime } = lab
const waiting = computed(() => pushTime.value === Infinity)
const running = computed(() => isPushRunning(pushTime.value))
const again = () => {
  lab.replay()
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonButton
      class="w-full"
      :disabled="running"
      @click="again"
    >
      Close it again, slowly
    </LessonButton>
    <p
      class="mt-1.5 min-h-11 text-[15px]"
      role="status"
    >
      <template v-if="waiting">
        We’ll slow it down 1 billion times. Bright electrons feel the push.
      </template>
      <template v-else-if="running">
        After <b>{{ (pushTime * 1e9).toFixed(1) }}</b> billionths of a second, <b class="text-primary">{{ percent(pushReached(pushTime)) }}</b> of the loop feels the push.
      </template>
      <template v-else>
        All of them feel it after <b>{{ (pushMeetsAfter * 1e9).toFixed(1) }}</b> billionths of a second. Then the bulb’s wire heats up and glows.
      </template>
    </p>
  </div>
</template>
