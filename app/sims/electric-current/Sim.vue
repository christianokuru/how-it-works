<script setup lang="ts">
import { createTour } from '../core/tour'
import TorchLesson from '../electricity/TorchLesson.vue'
import type { Tapped } from '../electricity/scene'
import ExploreWords from './ExploreWords.vue'
import { createExplorer } from './explore'
import { createLab, provideLab } from './lab'
import { panels } from './panels'
import { sceneLabels } from './sceneLabels'
import { parts, stops } from './stops'

defineProps<{ title: string, startAt?: number }>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number] }>()

const lab = createLab()
const tour = createTour(lab, { stops, parts }, { show: ({ look }) => lab.showStop(look) })
const explorer = createExplorer(lab)
provideLab(lab)
const { exploring, picture } = lab
const { stop, asking } = tour
const labels = computed(() => sceneLabels(lab, !exploring.value && Boolean(stop.value.ring) && tour.hinting.value))

const lesson = useTemplateRef('lesson')
const goInside = () => {
  if (exploring.value) explorer.go(1)
  else if (tour.index.value === 0) lesson.value!.visit(1)
}

function touch(tapped: Tapped) {
  if (!exploring.value && asking.value) return
  if (tapped.what === 'wire') return goInside()
  if (tapped.what === 'electron') lab.follow(tapped.electron)
  if (tapped.what === 'end') lab.testEnd(tapped.end)
  if (tapped.what === 'switch') {
    if (!exploring.value && stop.value.panel !== 'switch') return
    lab.flipSwitch()
  }
  // Following an electron is only the task of the stop that asks for it.
  if (tapped.what !== 'electron' || stop.value.panel === 'follow') tour.tapped()
}
</script>

<template>
  <TorchLesson
    ref="lesson"
    :title="title"
    :start-at="startAt"
    :tour="tour"
    :explorer="explorer"
    :exploring="exploring"
    :picture="picture"
    :labels="labels"
    :live="lab.live"
    :biggest="lab.copperCrowd"
    :tick="lab.tick"
    @opened="emit('opened')"
    @reached="(step, steps) => emit('reached', step, steps)"
    @touched="touch"
  >
    <template #panel>
      <component
        :is="panels[stop.panel]"
        v-if="stop.panel"
        :key="tour.index.value"
        class="mt-2"
        @tapped="tour.tapped"
      />
    </template>
    <template #explore>
      <ExploreWords :depth="explorer.depth.value" />
    </template>
  </TorchLesson>
</template>
