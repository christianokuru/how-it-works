<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
/** For people who can't tap the picture. */
const another = () => {
  lab.follow((lab.followed.value + 7) % lab.crowd.value.electrons.length)
  emit('tapped')
}
</script>

<template>
  <LessonButton
    class="w-full"
    @click="another"
  >
    Follow another one
  </LessonButton>
</template>
