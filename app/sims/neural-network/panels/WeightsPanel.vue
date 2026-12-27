<script setup lang="ts">
import { partsOfSelected } from '../facts'
import { useLab } from '../lab'

const lab = useLab()
const weights = computed(() => partsOfSelected(lab).map(part => part.weight))
const positive = computed(() => weights.value.filter(weight => weight > 0).length)
</script>

<template>
  <div>
    <div class="flex items-center gap-4">
      <LessonPanelsPixelGrid
        :values="weights"
        kind="weights"
        class="size-23 shrink-0"
      />
      <div>
        <p class="mb-1.5">
          <span class="text-primary">{{ positive }} positive</span>, <span class="text-error">{{ 64 - positive }} negative</span>
        </p>
        <LessonButton
          class="px-3.5"
          @click="lab.rollWeights()"
        >
          Roll again
        </LessonButton>
      </div>
    </div>
    <p class="mt-2 text-sm text-muted">
      {{ lab.changedWeights.value ? 'New set! The lesson uses the first one.' : 'They mean nothing yet. Training will change them.' }}
    </p>
  </div>
</template>
