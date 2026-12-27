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
const { stop } = tour
const labels = computed(() => sceneLabels(lab, !exploring.value && Boolean(stop.value.ring) && tour.hinting.value))

const lesson = useTemplateRef('lesson')
function touch({ what }: Tapped) {
  if (!exploring.value && tour.asking.value) return
  if (what === 'switch' && (exploring.value || stop.value.panel === 'switch')) {
    lab.flipSwitch()
    tour.tapped()
  }
  if (what !== 'jar') return
  if (exploring.value) explorer.go(explorer.depth.value + 1)
  else if (tour.index.value === 0) lesson.value!.visit(1)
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
    :biggest="lab.biggest"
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
