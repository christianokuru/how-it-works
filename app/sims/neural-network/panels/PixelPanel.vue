<script setup lang="ts">
import { decimal } from '../../core/text'
import { useLab } from '../lab'

const { image, input } = useLab()
const brightness = computed(() => image.value[input.value]!)

const shade = computed(() => {
  if (brightness.value < 0.02) return 'black'
  if (brightness.value < 0.35) return 'dark grey'
  if (brightness.value < 0.7) return 'grey'
  return brightness.value < 0.97 ? 'light grey' : 'white'
})
</script>

<template>
  <div class="flex items-baseline gap-2.5">
    <LessonPanelsBigNumber
      :note="shade"
      class="text-warning"
    >
      {{ decimal(brightness) }}
    </LessonPanelsBigNumber>
    <p class="flex-1 text-sm leading-snug text-muted">
      Pixel {{ input % 8 + 1 }} across, {{ Math.floor(input / 8) + 1 }} down.<br>0 is black and 1 is white.
    </p>
  </div>
</template>
