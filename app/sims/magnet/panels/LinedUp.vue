<script setup lang="ts">
import { useLab } from '../lab'

/** The share of the needles that is left when the ones that point opposite ways cancel out. */
const { linedUp } = useLab()
</script>

<template>
  <LessonPanelsShareBar
    name="Lined up"
    :share="Math.abs(linedUp)"
  />
</template>
