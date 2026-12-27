<script setup lang="ts">
import { decimal, signColour } from '../../core/text'
import { partsOfSelected } from '../facts'
import { useLab } from '../lab'

const lab = useLab()
const { counted, total, bias } = lab
const parts = computed(() => partsOfSelected(lab))
const done = computed(() => counted.value >= parts.value.length)
const soFar = computed(() => done.value
  ? total.value
  : parts.value.slice(0, counted.value).reduce((sum, part) => sum + part.product, 0))
const latest = computed(() => counted.value ? parts.value[counted.value - 1]!.product : 0)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      <LessonPanelsBigNumber
        :note="done ? `final total, all ${parts.length} added` : 'total so far'"
        :class="signColour(soFar)"
      >
        {{ decimal(soFar) }}
      </LessonPanelsBigNumber>
      <LessonPanelsBigNumber
        v-if="!done"
        :note="`pixel ${counted} of ${parts.length}`"
        :class="signColour(latest)"
      >
        {{ counted && latest >= 0 ? '+' : '' }}{{ decimal(latest) }}
      </LessonPanelsBigNumber>
    </div>
    <p
      v-if="done"
      class="mt-1.5 text-sm text-muted"
    >
      That includes {{ decimal(bias) }}, a small fixed extra called the bias.
    </p>
    <p class="mt-2.5 text-sm text-muted">
      Red is how a neuron says “this isn’t the shape I’m looking for”.
    </p>
  </div>
</template>
