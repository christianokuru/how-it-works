<script setup lang="ts">
import { percent } from '../../core/text'
import { BATCH_SIZE } from '../engine'
import { useLab } from '../lab'

/** Goes back and forth through the training of the real network. */
const { checkpoint, checkpoints, lastCheckpoint, isTaught, playing, score, showCheckpoint } = useLab()

const position = computed({ get: () => checkpoint.value, set: showCheckpoint })
const moment = computed(() => {
  if (isTaught.value) return 'After your teaching'
  const seen = checkpoints.value[checkpoint.value]!.round * BATCH_SIZE
  return seen ? `After ${seen.toLocaleString('en')} drawings` : 'Before any training'
})
</script>

<template>
  <LessonPanelsTimeLine
    v-model="position"
    v-model:playing="playing"
    :last="lastCheckpoint"
    :moment="moment"
    :result="`${percent(score)} right`"
  />
</template>
