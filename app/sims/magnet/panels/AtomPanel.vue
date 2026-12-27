<script setup lang="ts">
import { useLab } from '../lab'
import LinedUp from './LinedUp.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const flip = () => {
  lab.flipAtom()
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonButton
      class="w-full"
      @click="flip"
    >
      Turn one the wrong way
    </LessonButton>
    <LinedUp class="mt-2" />
  </div>
</template>
