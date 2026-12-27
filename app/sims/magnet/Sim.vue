<script setup lang="ts">
import SceneLesson from '../core/SceneLesson.vue'
import { createTour } from '../core/tour'
import ExploreWords from './ExploreWords.vue'
import { createExplorer } from './explore'
import { createLab, provideLab } from './lab'
import { panels } from './panels'
import type { Tapped } from './scene'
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
const labels = computed(() => sceneLabels(lab))

function touch(tapped: Tapped) {
  if (!exploring.value && tour.asking.value) return
  if (tapped.what === 'atom') {
    lab.flipAtom(tapped.atom)
    tour.tapped()
  }
  if (!exploring.value) return
  if (tapped.what === 'magnet') lab.turnRound()
  if (tapped.what === 'nail') explorer.go(1)
}

async function load() {
  const { createScene } = await import('./scene')
  return (host: HTMLElement, options: { calm: boolean, onZoom: (zoom: number) => void }) =>
    createScene(host, { ...options, live: lab.live, onTap: touch })
}
</script>

<template>
  <SceneLesson
    description="3D magnets: a bar magnet and a nail on a table, and the tiny magnets inside the nail. Drag to look around."
    :title="title"
    :start-at="startAt"
    :tour="tour"
    :explorer="explorer"
    :exploring="exploring"
    :picture="picture"
    :labels="labels"
    :tick="lab.tick"
    :load="load"
    @opened="emit('opened')"
    @reached="(step, steps) => emit('reached', step, steps)"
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
  </SceneLesson>
</template>
