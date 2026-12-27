<script setup lang="ts">
import { useLab } from '../lab'
import LinedUp from './LinedUp.vue'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { stroking } = lab
const kind = computed({ get: () => lab.kind.value, set: next => lab.useNail(next) })
const stroke = () => {
  lab.stroke()
  emit('tapped')
}
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="kind"
      :options="[{ value: 'iron', name: 'Iron' }, { value: 'steel', name: 'Steel' }]"
    />
    <LessonButton
      class="mt-2 w-full"
      :pressed="stroking > 0"
      @click="stroke"
    >
      {{ stroking > 0 ? 'Stroking…' : 'Stroke it with the magnet' }}
    </LessonButton>
    <LinedUp class="mt-2" />
  </div>
</template>
