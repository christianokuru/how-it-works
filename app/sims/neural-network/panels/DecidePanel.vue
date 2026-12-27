<script setup lang="ts">
import { useLab } from '../lab'

const { total } = useLab()
const answer = ref<boolean | null>(null)
const fires = computed(() => total.value > 0)
</script>

<template>
  <div>
    <div class="flex gap-2 *:flex-1">
      <LessonButton
        :pressed="answer === true"
        @click="answer = true"
      >
        It fires
      </LessonButton>
      <LessonButton
        :pressed="answer === false"
        @click="answer = false"
      >
        It stays quiet
      </LessonButton>
    </div>
    <p
      class="mt-2.5"
      role="status"
    >
      <template v-if="answer !== null">
        {{ answer === fires ? 'Yes.' : 'Not this time.' }}
        It’s {{ fires ? 'above zero, so it fires' : 'below zero, so it stays quiet and sends 0' }}.
        This rule is called an <b>activation function</b>.
      </template>
    </p>
  </div>
</template>
