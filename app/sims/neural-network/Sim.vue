<script setup lang="ts">
import { createExplorer, depths, provideExplorer } from './explore'
import DrawDialog from './DrawDialog.vue'
import ExploreWords from './ExploreWords.vue'
import { createLab, provideLab } from './lab'
import { NEURONS, placeOfNeuron, PLACES } from './layout'
import { panels } from './panels'
import type { FindNearest, NetworkScene } from './scene'
import { sceneLabels } from './sceneLabels'
import { stops } from './stops'
import TeachWords from './TeachWords.vue'
import { createTour } from './tour'
import { checkpoints, isTrained, joinTraining, trainedShare } from './training'

const { title, startAt = 1 } = defineProps<{ title: string, startAt?: number }>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number] }>()

const calm = useReducedMotion()
const lab = createLab(checkpoints)
const tour = createTour(lab, calm)
const explorer = createExplorer(lab)
provideLab(lab)
provideExplorer(explorer)
const { exploring } = lab
const { stop, asking } = tour

const player = useTemplateRef('player')
const picture = useTemplateRef('picture')
const drawDialog = useTemplateRef('drawDialog')

/** The network has finished training and the lesson can start. */
const ready = ref(false)
/** The signal has reached the answers. */
const answered = ref(false)
const noPicture = ref(false)
/** The visitor just came back to where they stopped last time. */
const welcomeBack = ref(false)
const scene = shallowRef<NetworkScene>()

// ---------- moving around

const visit = (index: number) => {
  tour.visit(index)
  welcomeBack.value = false
  emit('reached', index + 1, stops.length)
  player.value?.toTop()
}
const toggleWhy = () => {
  tour.toggleWhy()
  player.value?.toTop()
}
const startExploring = () => {
  // Someone who leaves the lesson early still gets a network that can read.
  if (!stop.value.look.trained && !stop.value.plays) lab.showCheckpoint(lab.lastCheckpoint.value)
  lab.isOwnDrawing.value = false
  explorer.enter()
  player.value?.toTop()
}
/** Back to the stop they left. After the last one, the tour starts again. */
const backToTour = () => visit(tour.isLast.value ? 0 : tour.index.value)
const tappedInTour = () => {
  tour.hinting.value = false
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
  tappedInTour()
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

let leaveTraining = () => {}
let left = false
const scope = getCurrentScope()!

async function drawPicture() {
  try {
    const { createScene } = await import('./scene')
    if (left) return
    scene.value = createScene(picture.value!, {
      calm,
      onTap: tap,
      onZoom: zoom => exploring.value && explorer.zoomed(zoom),
      onAnswers: reached => answered.value = reached,
      onCounted: count => lab.counted.value = count,
    })
    scope.run(() => connect(scene.value!))
  }
  catch {
    // Every number still works without the picture, so the lesson goes on.
    noPicture.value = true
  }
}

onMounted(() => {
  leaveTraining = joinTraining()
  // The untrained network can be drawn while the rest is still training.
  watch(() => checkpoints.value.length > 0, started => started && drawPicture(), { immediate: true })
  watch(isTrained, (done) => {
    if (!done) return
    ready.value = true
    visit(startAt - 1)
    welcomeBack.value = startAt > 1
    emit('opened')
  }, { immediate: true })
})

onBeforeUnmount(() => {
  left = true
  leaveTraining()
  scene.value?.dispose()
})
</script>

<template>
  <LessonPlayer
    ref="player"
    :title="ready && !exploring ? tour.part.value : title"
  >
    <template #action>
      <LessonButton
        class="px-3.5"
        :disabled="!ready"
        @click="exploring ? backToTour() : startExploring()"
      >
        {{ exploring ? 'Tour' : 'Explore' }}
      </LessonButton>
    </template>

    <template #picture>
      <div
        ref="picture"
        role="img"
        aria-label="3D neural network. Drag to look around."
        class="relative cursor-grab touch-none overflow-hidden bg-default [&>canvas]:absolute [&>canvas]:inset-0"
      >
        <p
          v-if="noPicture"
          class="absolute inset-0 grid place-content-center p-6 text-center text-muted"
        >
          Your browser can’t show the 3D picture. The numbers below still work, and the whole lesson is written out under them.
        </p>
      </div>
    </template>

    <template
      v-if="ready && !exploring"
      #progress
    >
      <LessonProgress
        :step="tour.index.value + 1"
        :steps="stops.length"
      />
    </template>

    <template v-if="!ready">
      <LessonText
        title="Building the network"
        text="A real one is training on your device. It takes a few seconds."
      />
      <LessonPanelsShareBar
        :share="trainedShare"
        class="mt-2"
      />
    </template>
    <TeachWords
      v-else-if="exploring && explorer.isTeaching.value"
      @draw="drawDialog!.open()"
    />
    <ExploreWords
      v-else-if="exploring"
      @draw="drawDialog!.open()"
    />
    <template v-else>
      <p
        v-if="welcomeBack"
        class="mb-2 flex items-center justify-between gap-3 text-sm text-muted"
      >
        Welcome back. You stopped here.
        <button
          type="button"
          class="-my-2 min-h-11 cursor-pointer font-semibold text-primary underline underline-offset-4"
          @click="visit(0)"
        >
          Start again
        </button>
      </p>
      <LessonText v-bind="tour.words.value" />
      <div v-show="!asking">
        <LessonTapTip v-if="stop.tip && tour.hinting.value">
          {{ stop.tip }}
        </LessonTapTip>
        <component
          :is="panels[stop.panel]"
          v-if="stop.panel"
          :key="tour.index.value"
          class="mt-2"
          @tapped="tappedInTour"
        />
      </div>
    </template>

    <template
      v-if="ready"
      #nav
    >
      <template v-if="exploring">
        <LessonButton
          v-for="({ name }, depth) in depths"
          :key="name"
          :pressed="depth === explorer.depth.value"
          @click="explorer.go(depth)"
        >
          {{ name }}
        </LessonButton>
      </template>
      <template v-else>
        <LessonButton
          :disabled="tour.index.value === 0"
          @click="visit(tour.index.value - 1)"
        >
          Back
        </LessonButton>
        <LessonButton
          v-if="stop.why"
          look="gold"
          :aria-expanded="asking"
          @click="toggleWhy"
        >
          {{ asking ? 'Got it' : 'Why?' }}
        </LessonButton>
        <template v-if="tour.isLast.value">
          <LessonButton @click="drawDialog!.open()">
            Draw
          </LessonButton>
          <LessonButton
            look="main"
            @click="startExploring"
          >
            Explore
          </LessonButton>
        </template>
        <LessonButton
          v-else
          look="main"
          @click="visit(tour.index.value + 1)"
        >
          {{ stop.next ?? 'Next' }}
        </LessonButton>
      </template>
    </template>
  </LessonPlayer>
  <DrawDialog
    ref="drawDialog"
    @send="explorer.readDrawing"
  />
</template>
