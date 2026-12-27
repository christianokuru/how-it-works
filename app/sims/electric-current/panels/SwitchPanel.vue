<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { closed } = lab
const flip = () => {
  lab.flipSwitch()
  emit('tapped')
}
</script>

<template>
  <div class="flex items-center gap-3">
    <LessonButton
      class="flex-1"
      :pressed="closed"
      @click="flip"
    >
      {{ closed ? 'Open the switch' : 'Close the switch' }}
    </LessonButton>
    <p
      class="flex-1 text-[15px]"
      role="status"
    >
      <template v-if="closed">
        One full loop. The bulb is <b class="text-primary">on</b>.
      </template>
      <template v-else>
        There’s a gap. The bulb is <b>off</b>.
      </template>
    </p>
  </div>
</template>
