<script setup lang="ts">
import type { Side } from '../../electricity/plates'
import { useLab } from '../lab'

/** Puts a plate in the liquid, and counts what happens to it. */
const { side } = defineProps<{ side: Side, plate: string, atoms: string, electrons: string }>()
const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { dipped, extra, missing } = lab
const count = computed(() => side === 'minus' ? extra.value : missing.value)
const dip = () => {
  lab.dip(side)
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonButton
      v-if="!dipped[side]"
      class="w-full"
      @click="dip"
    >
      Put the {{ plate }} in
    </LessonButton>
    <div
      v-else
      class="grid gap-0.5 text-[15px]"
    >
      <LessonPanelsSumRow :name="atoms">
        <b>{{ count / 2 }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow :name="electrons">
        <b class="text-primary">{{ count }}</b>
      </LessonPanelsSumRow>
    </div>
  </div>
</template>
