<script setup lang="ts">
import { METALS } from '../../electricity/metals'
import { useLab } from '../lab'
import type { Tested } from '../lab'

/** Buttons that put another metal in the loop. */
const { metals } = defineProps<{ metals: readonly Tested[] }>()
const emit = defineEmits<{ tapped: [] }>()
const lab = useLab()
const metal = computed({
  get: () => lab.metal.value,
  set(next) {
    lab.use(next)
    emit('tapped')
  },
})
const options = computed(() => metals.map(value => ({ value, name: METALS[value].name })))
</script>

<template>
  <LessonPanelsChoiceRow
    v-model="metal"
    class="flex-wrap *:min-w-[40%]"
    :options="options"
  />
</template>
