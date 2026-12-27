<script setup lang="ts">
import { useLab } from '../lab'
import LinedUp from './LinedUp.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const again = () => {
  lab.heatAndCool()
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonButton
      class="w-full"
      @click="again"
    >
      Heat it, and let it cool
    </LessonButton>
    <LinedUp class="mt-2" />
    <p class="mt-1 text-[13px] text-muted">
      What is left when needles that point opposite ways cancel out.
    </p>
  </div>
</template>
