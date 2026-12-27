<script setup lang="ts">
import { percent } from '../core/text'
import { testCount } from './facts'
import { useExplorer } from './explore'
import { useLab } from './lab'

defineEmits<{ draw: [] }>()
/** Sure enough to say it learned, and too sure for another tap to matter. */
const LEARNED = 0.8
const ENOUGH = 0.97

const lab = useLab()
const explorer = useExplorer()
const { teaching, scoreBefore } = explorer
const { label, guess, chances, score } = lab

const digit = computed(() => label.value ?? 0)
const share = computed(() => chances.value[digit.value]!)
const learned = computed(() => guess.value === digit.value && share.value > LEARNED)
/** How many more of the other drawings it gets right than before the teaching. */
const difference = computed(() => Math.round(score.value * testCount) - Math.round(scoreBefore.value * testCount))

const words = computed(() => {
  if (teaching.value === 'labelling') {
    return { title: 'What did you draw?', text: 'Tap the right digit. You’re writing the <b>label</b> now, like the people in stop 14.' }
  }
  return {
    title: guess.value === digit.value ? `It says ${digit.value} now!` : `It says ${guess.value}, but it’s ${digit.value === 8 ? 'an' : 'a'} ${digit.value}`,
    text: learned.value
      ? `You just trained a neural network. Draw another strange ${digit.value} and see if it learned.`
      : `Each tap moves every weight a little, so the total for ${digit.value} goes up and the others go down.`,
  }
})
</script>

<template>
  <div>
    <LessonText v-bind="words" />
    <div
      v-if="teaching === 'labelling'"
      class="mt-2 grid grid-cols-5 gap-2"
    >
      <LessonButton
        v-for="choice in 10"
        :key="choice"
        class="min-h-13 text-xl"
        @click="explorer.writeLabel(choice - 1)"
      >
        {{ choice - 1 }}
      </LessonButton>
    </div>
    <div
      v-else
      class="mt-2"
    >
      <LessonPanelsShareBar
        :name="`${digit} gets`"
        :share="share"
      />
      <p class="my-2">
        Score on {{ testCount }} other digits: <b>{{ percent(scoreBefore, 1) }} → {{ percent(score, 1) }}</b><br>
        <span class="text-sm text-muted">
          <template v-if="difference === 0">The others haven’t changed.</template>
          <template v-else-if="difference > 0">Your lesson even helped with the others.</template>
          <template v-else>Your lesson cost it a little on the others. That’s why real training mixes many digits.</template>
        </span>
      </p>
      <div class="flex gap-2 *:flex-1">
        <LessonButton
          :look="learned ? 'plain' : 'main'"
          :disabled="share > ENOUGH"
          @click="lab.teach(digit)"
        >
          Teach it
        </LessonButton>
        <LessonButton
          :look="learned ? 'main' : 'plain'"
          @click="$emit('draw')"
        >
          Draw another
        </LessonButton>
        <LessonButton @click="explorer.forget()">
          Forget
        </LessonButton>
      </div>
    </div>
  </div>
</template>
