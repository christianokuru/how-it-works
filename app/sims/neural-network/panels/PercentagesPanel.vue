<script setup lang="ts">
import { percent } from '../../core/text'
import { useLab } from '../lab'

const { chances, guess } = useLab()
</script>

<template>
  <LessonPanelsDigitColumns
    :values="[...chances]"
    :lit="[guess]"
    :names="[...chances].map(chance => percent(chance))"
  />
</template>
