<script setup lang="ts">
import { useLab } from '../lab'

const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const { pace } = lab
const charging = computed({
  get: () => lab.charging.value,
  set(next) {
    lab.join({ charging: next })
    emit('tapped')
  },
})
/** Below zero, more went the other way. */
const zinc = computed(() => pace.value.landed.minus - pace.value.left.minus)
const copper = computed(() => pace.value.landed.plus - pace.value.left.plus)
const grown = (atoms: number) => `${atoms < 0 ? '−' : '+'}${Math.abs(atoms)} atoms`
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="charging"
      :options="[{ value: false, name: 'Use the cell' }, { value: true, name: 'Connect the charger' }]"
    />
    <div class="mt-1.5 grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Electrons go to the">
        <b class="text-primary">{{ charging ? 'zinc' : 'copper' }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Zinc plate">
        <b :class="zinc < 0 ? 'text-error' : 'text-primary'">{{ grown(zinc) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Copper plate">
        <b :class="copper < 0 ? 'text-error' : 'text-primary'">{{ grown(copper) }}</b>
      </LessonPanelsSumRow>
      <p class="text-[13px] text-muted">
        Counted over the last 8 seconds of this picture.
      </p>
    </div>
  </div>
</template>
