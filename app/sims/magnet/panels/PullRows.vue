<script setup lang="ts">
import { useLab } from '../lab'
import { frictionOn, START_GAP } from '../table'
import { centimetres, newtons } from '../units'

/** The gap, and the force through it. */
const lab = useLab()
const { gap, pull, body } = lab
const friction = computed(() => body.value ? frictionOn(body.value) : 0)
const back = computed(() => gap.value < 1 || gap.value > START_GAP + 1)
</script>

<template>
  <div>
    <div class="grid gap-0.5 text-[15px]">
      <LessonPanelsSumRow name="Gap">
        <b>{{ centimetres(gap) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow :name="pull < 0 ? 'Push' : 'Pull'">
        <b :class="pull < 0 ? 'text-error' : 'text-primary'">{{ newtons(pull) }}</b>
      </LessonPanelsSumRow>
      <LessonPanelsSumRow name="Needed to beat friction">
        <b>{{ newtons(friction) }}</b>
      </LessonPanelsSumRow>
    </div>
    <LessonButton
      class="mt-2 w-full"
      :disabled="!back"
      @click="lab.putBack()"
    >
      Start again from far away
    </LessonButton>
  </div>
</template>
