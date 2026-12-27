<script setup lang="ts">
import { favouriteDigits, firingPerDigit } from '../facts'
import { useLab } from '../lab'

const lab = useLab()
</script>

<template>
  <div>
    <LessonPanelsDigitColumns
      role="img"
      aria-label="How strongly it fires for each digit"
      :values="firingPerDigit(lab)"
      :lit="favouriteDigits(lab)"
    />
    <p class="mt-1.5 text-sm text-muted">
      Taller means it fires more strongly for that digit.
    </p>
  </div>
</template>
