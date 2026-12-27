<script setup lang="ts">
import { percent } from '../../core/text'
import { testCount, timesItSays } from '../facts'
import { useLab } from '../lab'

const DIGIT = 3
const { chances, guess, weights, score, fixAll } = useLab()
const taps = ref(0)
const share = computed(() => chances.value[DIGIT]!)
/** Once it is sure, see what it learned to say to everything else. */
const saysItTo = computed(() => share.value > 0.5 ? timesItSays(weights.value, DIGIT) : 0)

const fix = () => {
  taps.value++
  fixAll(DIGIT)
}
</script>

<template>
  <div>
    <LessonPanelsShareBar
      name="3 gets"
      :share="share"
    />
    <p
      class="mt-1.5 mb-2"
      role="status"
    >
      <template v-if="saysItTo">
        Now try it on {{ testCount }} other digits: it calls <b>{{ saysItTo }}</b> of them a 3, so only <b class="text-error">{{ percent(score) }}</b> are right!
      </template>
      <template v-else-if="guess === DIGIT">
        <b class="text-primary">It says 3!</b> Keep going to make it surer.
      </template>
      <template v-else>
        It says {{ guess }}. Taps: {{ taps }}
      </template>
    </p>
    <LessonButton
      look="main"
      block
      :disabled="share > 0.9"
      @click="fix"
    >
      Move every weight a little
    </LessonButton>
  </div>
</template>
