<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const { highlight } = useLab()
watch(highlight, () => emit('tapped'))
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="highlight"
      :options="[{ value: 'zinc', name: 'Zinc ions' }, { value: 'sulfate', name: 'Sulfate ions' }]"
    />
    <p
      class="mt-1.5 min-h-11 text-[15px]"
      role="status"
    >
      <template v-if="highlight === 'zinc'">
        <b>Grey, 2+.</b> A zinc atom that lost two electrons. The metal plate is made of the same atoms, with nothing missing.
      </template>
      <template v-else-if="highlight === 'sulfate'">
        <b>Green, 2−.</b> One sulfur and four oxygen atoms together, with two electrons too many. We draw them as one ball.
      </template>
    </p>
  </div>
</template>
