<script setup lang="ts">
import { createFrames } from '../core/frames'
import { createTour } from '../core/tour'
import ExploreWords from './ExploreWords.vue'
import { createExplorer, depths, provideExplorer } from './explore'
import { createLab, provideLab } from './lab'
import { panels } from './panels'
import type { Tapped, TorchScene } from './scene'
import { sceneLabels } from './sceneLabels'
import { parts, stops } from './stops'

const { title, startAt } = defineProps<{ title: string, startAt?: number }>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number] }>()

const calm = useReducedMotion()
const lab = createLab()
const tour = createTour(lab, { stops, parts }, { show: ({ look }) => lab.showStop(look) })
const explorer = createExplorer(lab)
provideLab(lab)
provideExplorer(explorer)
const { exploring } = lab
const { stop, asking } = tour

// ---------- touching the picture

const lesson = useTemplateRef('lesson')
const goInside = () => {
  if (exploring.value) explorer.go(1)
  else if (tour.index.value === 0) lesson.value!.visit(1)
}

function tap(tapped: Tapped) {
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

// ---------- the picture

const labels = computed(() => sceneLabels(lab, !exploring.value && Boolean(stop.value.ring) && tour.hinting.value))

const scope = getCurrentScope()!
async function loadPicture() {
  const { createScene } = await import('./scene')
  return (host: HTMLElement): TorchScene => {
    const torch = createScene(host, {
      calm,
      live: lab.live,
      biggest: lab.copperCrowd,
      onTap: tap,
      onZoom: zoom => exploring.value && explorer.zoomed(zoom),
    })
    scope.run(() => {
      watch(lab.picture, torch.show, { immediate: true })
      watch(labels, torch.setLabels, { immediate: true })
      watch(() => [lab.view.value, tour.index.value, exploring.value], torch.straighten)
    })
    return torch
  }
}

// ---------- time. It also runs when the browser can't draw the picture, so the numbers still work.

const picture = useTemplateRef('picture')
let frames: ReturnType<typeof createFrames> | undefined
onMounted(() => {
  frames = createFrames(picture.value!, lab.tick)
  frames.start()
})
onBeforeUnmount(() => frames?.stop())
</script>

<template>
  <LessonTour
    ref="lesson"
    roomy
    :title="title"
    :tour="tour"
    :start-at="startAt"
    :exploring="exploring"
    :depths="depths.map(({ name }) => name)"
    :depth="explorer.depth.value"
    @reached="(step, steps) => emit('reached', step, steps)"
    @explore="explorer.enter()"
    @go="depth => explorer.go(depth)"
  >
    <template #picture>
      <div
        ref="picture"
        class="grid"
      >
        <LessonPicture
          label="3D torch: a battery, a switch and a bulb, joined by copper wire. Drag to look around."
          :load="loadPicture"
          @loaded="emit('opened')"
        />
      </div>
    </template>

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
      <ExploreWords />
    </template>
  </LessonTour>
</template>
