<script setup lang="ts">
import { useLab } from '../lab'
import type { End } from '../../electricity/picture'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const end = computed({
  get: () => lab.testedEnd.value,
  set(next: End | null) {
    if (next) lab.testEnd(next)
    emit('tapped')
  },
})
const ends = [{ value: 'minus', name: 'Test the − end' }, { value: 'plus', name: 'Test the + end' }] as const
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="end"
      :options="ends"
    />
    <p
      class="mt-1.5 min-h-5.5 text-[15px]"
      role="status"
    >
      <template v-if="end === 'minus'">
        It pushes the electron <b class="text-primary">away</b>. Two negatives push each other apart.
      </template>
      <template v-else-if="end === 'plus'">
        It pulls the electron <b class="text-primary">in</b>. Positive and negative pull together.
      </template>
    </p>
  </div>
</template>
