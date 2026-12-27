<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const arrows = computed({
  get: () => lab.arrows.value,
  set(next) {
    lab.arrows.value = next
    emit('tapped')
  },
})
const options = [{ value: 'electrons', name: 'Electrons' }, { value: 'exam', name: 'Exam arrows' }] as const
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="arrows"
      :options="options"
    />
    <p
      class="mt-1.5 text-[15px]"
      role="status"
    >
      {{ arrows === 'exam' ? 'The arrows point from + to −. The electrons haven’t changed.' : 'The arrows show how the electrons really drift: from − to +.' }}
    </p>
  </div>
</template>
