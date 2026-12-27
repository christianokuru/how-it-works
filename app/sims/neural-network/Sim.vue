<script setup lang="ts">
import { createTour } from '../core/tour'
import type { FindNearest } from '../core/view'
import { createExplorer, depths, provideExplorer } from './explore'
import DrawDialog from './DrawDialog.vue'
import ExploreWords from './ExploreWords.vue'
import { createLab, provideLab } from './lab'
import { NEURONS, placeOfNeuron, PLACES } from './layout'
import { panels } from './panels'
import type { NetworkScene } from './scene'
import { sceneLabels } from './sceneLabels'
import { parts, stops } from './stops'
import TeachWords from './TeachWords.vue'
import { checkpoints, isTrained, joinTraining, trainedShare } from './training'

const { title, startAt } = defineProps<{ title: string, startAt?: number }>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number] }>()

const calm = useReducedMotion()
const lab = createLab(checkpoints)
const tour = createTour(lab, { stops, parts }, {
  show({ look, plays }) {
    lab.showStop(look)
    lab.playing.value = Boolean(plays) && !calm
  },
  pause: () => lab.playing.value = false,
})
const explorer = createExplorer(lab)
provideLab(lab)
provideExplorer(explorer)
const { exploring } = lab
const { stop, asking } = tour

const drawDialog = useTemplateRef('drawDialog')

/** The network has finished training and the lesson can start. */
const ready = ref(false)
/** The signal has reached the answers. */
const answered = ref(false)

// ---------- moving around

const startExploring = () => {
  // Someone who leaves the lesson early still gets a network that can read.
  if (!stop.value.look.trained && !stop.value.plays) lab.showCheckpoint(lab.lastCheckpoint.value)
  lab.isOwnDrawing.value = false
  explorer.enter()
}

function tap(findNearest: FindNearest) {
  if (!ready.value) return
  if (exploring.value) {
    const near = explorer.depth.value === 1 ? NEURONS.filter(({ layer }) => layer === lab.selected.value.layer) : NEURONS
    const found = findNearest(near.map(placeOfNeuron))
    if (found !== null) explorer.choose(near[found]!)
    return
  }
  if (asking.value || !stop.value.tap) return
  const found = findNearest(PLACES[stop.value.tap === 'pixel' ? 0 : 1]!)
  if (found === null) return
  const target = stop.value.tap === 'pixel' ? lab.input : lab.pickedNeuron
  target.value = found
  tour.tapped()
}

// ---------- the picture

const labels = computed(() => sceneLabels(lab, {
  answered: ready.value && answered.value,
  ring: ready.value && (exploring.value ? explorer.hinting.value && explorer.depth.value < 2 : tour.hinting.value),
  marksLabel: ready.value && !exploring.value && Boolean(stop.value.marksLabel),
  picking: ready.value && !exploring.value && stop.value.tap === 'neuron',
}))

/** Keeps the 3D picture the same as the lab. The order matters: numbers first, then the camera and the signal. */
function connect(network: NetworkScene) {
  const now = { immediate: true }
  watch(lab.picture, network.show, now)
  watch(lab.shot, ({ view, tint = 'signals', signal, count }) => {
    network.lookAt(view)
    network.tint(tint)
    network.send(...signal)
    if (count) network.count(count)
  }, now)
  watch(labels, network.setLabels, now)
  watch(lab.correction, directions => directions ? network.correct(directions) : network.stopCorrecting())
}

const scope = getCurrentScope()!
async function loadPicture() {
  const { createScene } = await import('./scene')
  return (host: HTMLElement) => {
    const network = createScene(host, {
      calm,
      onTap: tap,
      onZoom: zoom => exploring.value && explorer.zoomed(zoom),
      onAnswers: reached => answered.value = reached,
      onCounted: count => lab.counted.value = count,
    })
    scope.run(() => connect(network))
    return network
  }
}

let leaveTraining = () => {}
onMounted(() => {
  leaveTraining = joinTraining()
  watch(isTrained, done => ready.value ||= done, { immediate: true })
})
onBeforeUnmount(() => leaveTraining())
</script>

<template>
  <LessonTour
    :title="title"
    :tour="tour"
    :ready="ready"
    :start-at="startAt"
    :exploring="exploring"
    :depths="depths.map(({ name }) => name)"
    :depth="explorer.depth.value"
    @opened="emit('opened')"
    @reached="(step, steps) => emit('reached', step, steps)"
    @explore="startExploring"
    @go="depth => explorer.go(depth)"
  >
    <template #picture>
      <!-- The untrained network can be drawn while the rest is still training. -->
      <LessonPicture
        label="3D neural network. Drag to look around."
        :start="checkpoints.length > 0"
        :load="loadPicture"
      />
    </template>

    <template #loading>
      <LessonText
        title="Building the network"
        text="A real one is training on your device. It takes a few seconds."
      />
      <LessonPanelsShareBar
        :share="trainedShare"
        class="mt-2"
      />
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
      <TeachWords
        v-if="explorer.isTeaching.value"
        @draw="drawDialog!.open()"
      />
      <ExploreWords
        v-else
        @draw="drawDialog!.open()"
      />
    </template>

    <template #ending>
      <LessonButton @click="drawDialog!.open()">
        Draw
      </LessonButton>
    </template>
  </LessonTour>
  <DrawDialog
    ref="drawDialog"
    @send="explorer.readDrawing"
  />
</template>
