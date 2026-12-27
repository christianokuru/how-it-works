<script setup lang="ts">
import { useLab } from '../lab'
import { microteslas } from '../units'

const emit = defineEmits<{ tapped: [] }>()
const { compasses, walked, strength } = useLab()
watch([compasses, walked], () => emit('tapped'))
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="compasses"
      :options="[{ value: 'one', name: 'One' }, { value: 'many', name: 'Many' }, { value: 'lines', name: 'Lines' }]"
    />
    <template v-if="compasses === 'one'">
      <LessonPanelsSliderRow
        v-model="walked"
        name="Walk round"
        :min="0"
        :max="1"
        :step="0.01"
        :shown="`${Math.round(walked * 360)}°`"
      />
      <LessonPanelsSumRow
        class="text-[15px]"
        name="Strength here, in microteslas"
      >
        <b class="text-primary">{{ microteslas(strength) }}</b>
      </LessonPanelsSumRow>
    </template>
    <p
      v-else
      class="mt-1.5 text-[15px]"
    >
      {{ compasses === 'many' ? 'Every needle is worked out from the field in its place.' : 'Each line goes the way the compasses point.' }}
    </p>
  </div>
</template>
