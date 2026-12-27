<script setup lang="ts">
import { useLab } from '../lab'

const { image, label, guess } = useLab()
</script>

<template>
  <div>
    <div class="grid grid-cols-3 gap-2.5 text-center text-[13px] leading-tight text-muted">
      <div>
        <LessonPanelsPixelGrid
          :values="image"
          kind="brightness"
          class="mx-auto mb-1 size-14.5"
        />
        The drawing
      </div>
      <div>
        <b class="mb-1 block text-[46px] leading-14.5 text-warning">{{ label }}</b>
        Label, written by a person
      </div>
      <div>
        <b
          class="mb-1 block text-[46px] leading-14.5"
          :class="guess === label ? 'text-primary' : 'text-error'"
        >{{ guess }}</b>
        The network’s guess
      </div>
    </div>
    <p class="mt-2">
      {{ label }} and {{ guess }} don’t match, so it’s wrong.
    </p>
  </div>
</template>
