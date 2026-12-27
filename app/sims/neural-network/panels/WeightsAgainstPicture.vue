<script setup lang="ts">
import { decimal, signColour } from '../../core/text'
import { weightIndex } from '../engine'
import { partsOfSelected } from '../facts'
import { useLab } from '../lab'

/** A layer 1 neuron's weights next to the picture, so you can see what it looks for. */
const { followGold = false } = defineProps<{ followGold?: boolean }>()
/** Pixel 4 across, 1 down: the weight the lesson follows from random to trained. */
const GOLD_PIXEL = 3

const lab = useLab()
const { image, total, isSwitchedOff, untrainedWeights, selected } = lab
const weights = computed(() => partsOfSelected(lab).map(part => part.weight))
const goldBefore = computed(() => untrainedWeights.value[weightIndex(0, GOLD_PIXEL, selected.value.neuron)]!)
</script>

<template>
  <div class="grid grid-cols-3 gap-2.5 text-[13px] leading-tight text-muted">
    <div>
      <LessonPanelsPixelGrid
        :values="image"
        kind="brightness"
        class="mb-0.5 w-full max-w-[70px]"
      />
      The picture
    </div>
    <div>
      <LessonPanelsPixelGrid
        :values="weights"
        kind="weights"
        :marked="followGold ? GOLD_PIXEL : undefined"
        class="mb-0.5 w-full max-w-[70px]"
      />
      Its weights
    </div>
    <div>
      <p>Total</p>
      <b
        class="block text-xl leading-tight"
        :class="signColour(total)"
      >{{ decimal(total) }}</b>
      <p>{{ isSwitchedOff ? 'Switched off' : total > 0 ? 'It fires' : 'It stays quiet' }}</p>
      <p
        v-if="followGold"
        class="mt-[5px] text-warning"
      >
        Gold weight:<br>{{ decimal(goldBefore) }} → {{ decimal(weights[GOLD_PIXEL]!) }}
      </p>
    </div>
  </div>
</template>
