<script setup lang="ts">
import { adds, decimal, percent, signColour, takesAway } from '../core/text'
import { neuronKey } from './engine'
import { useExplorer } from './explore'
import { byEffect, firingIn, neuronsIn, partsOfSelected } from './facts'
import { useLab } from './lab'
import AnswersPanel from './panels/AnswersPanel.vue'
import TrainingTimeline from './panels/TrainingTimeline.vue'
import WeightsAgainstPicture from './panels/WeightsAgainstPicture.vue'

defineEmits<{ draw: [] }>()
const lab = useLab()
const explorer = useExplorer()
const { depth, teaching } = explorer
const { selected, total, run, guess, chances, label, isOwnDrawing, isSwitchedOff, switchedOff } = lab

const isAnswer = computed(() => selected.value.layer === 2)
const biggestParts = computed(() => byEffect(partsOfSelected(lab)).slice(0, 3))
const inputs = computed(() => run.value.outputs[selected.value.layer]!.length)

const titles = [
  () => `It says ${guess.value}`,
  () => isAnswer.value ? 'The 10 answers' : `Layer ${selected.value.layer + 1}`,
  () => isAnswer.value ? `Answer neuron ${selected.value.neuron}` : `Neuron ${selected.value.neuron + 1} in layer ${selected.value.layer + 1}`,
]

const texts = [
  () => {
    if (!isOwnDrawing.value) return `The real answer is ${label.value}. Tap any neuron to go inside it.`
    return teaching.value === 'right' ? 'It read handwriting it has never seen before. Now draw a strange one!' : 'That’s your drawing. Is it right?'
  },
  () => {
    const { layer } = selected.value
    return layer === 2 ? 'Tap an answer to see what voted for it.' : `${firingIn(lab, layer === 0 ? 1 : 2)} of ${neuronsIn(layer)} neurons are firing. Tap one.`
  },
  () => selected.value.layer === 0
    ? `Bright pixels on ${adds('blue')} add. On ${takesAway('red')}, they take away.`
    : `It gets numbers from the ${inputs.value} neurons in layer ${selected.value.layer}.`,
  () => `The 3 inputs that change its total most, out of ${inputs.value}:${isSwitchedOff.value ? ' (it’s off, so it sends 0)' : ''}`,
]

/** What changed after a neuron was switched on or off. It goes away when the visitor moves on. */
const news = ref('')
watch([lab.shot, lab.checkpoint, lab.image], () => news.value = '')
const toggleNeuron = () => {
  lab.toggleNeuron()
  const off = switchedOff.value.size
  news.value = `The network now says ${guess.value}, ${percent(chances.value[guess.value]!)} sure.${off ? ` ${off} switched off.` : ''}`
}

const title = computed(() => titles[Math.min(depth.value, 2)]!())
const text = computed(() => news.value || texts[depth.value]!())
const sourceName = (from: number) => selected.value.layer === 0
  ? `Pixel ${from % 8 + 1} across, ${Math.floor(from / 8) + 1} down`
  : `Layer ${selected.value.layer}, neuron ${from + 1}`
</script>

<template>
  <div>
    <LessonText
      :title="title"
      :text="text"
    />
    <div class="mt-2">
      <AnswersPanel v-if="depth === 0" />
      <WeightsAgainstPicture v-else-if="depth === 2 && selected.layer === 0" />
      <div
        v-else-if="depth > 1"
        class="grid gap-0.5 text-[15px]"
      >
        <LessonPanelsSumRow
          v-for="part in biggestParts"
          :key="part.from"
          :name="sourceName(part.from)"
        >
          {{ decimal(part.input) }} × {{ decimal(part.weight) }} = <b :class="signColour(part.product)">{{ decimal(part.product) }}</b>
        </LessonPanelsSumRow>
        <LessonPanelsSumRow :name="depth === 3 ? 'Total with its bias (a fixed extra)' : 'Total'">
          <b :class="signColour(total)">{{ decimal(total) }}</b>
        </LessonPanelsSumRow>
      </div>
    </div>
    <div class="mt-2 flex gap-2 *:flex-1">
      <LessonButton
        v-if="depth > 1 && !isAnswer"
        :key="neuronKey(selected.layer, selected.neuron)"
        :pressed="isSwitchedOff"
        @click="toggleNeuron"
      >
        {{ isSwitchedOff ? 'Switch it back on' : 'Switch this neuron off' }}
      </LessonButton>
      <template v-else-if="depth === 0 && isOwnDrawing && teaching === 'unknown'">
        <LessonButton @click="teaching = 'right'">
          Yes, it’s right
        </LessonButton>
        <LessonButton
          look="main"
          @click="teaching = 'labelling'"
        >
          No, teach it
        </LessonButton>
      </template>
      <template v-else>
        <LessonButton @click="explorer.showRandomDigit()">
          New digit
        </LessonButton>
        <LessonButton @click="$emit('draw')">
          Draw one
        </LessonButton>
      </template>
    </div>
    <TrainingTimeline />
  </div>
</template>
