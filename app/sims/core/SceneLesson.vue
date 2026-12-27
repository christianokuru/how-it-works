<script setup lang="ts" generic="Picture extends { view: string }">
import type { Explorer } from './explorer'
import { createFrames } from './frames'
import type { Label } from './labels'
import type { Tour } from './tour'

/** What a lesson needs from its 3D scene. */
interface LessonScene {
  show: (picture: Picture) => void
  setLabels: (labels: readonly Label[]) => void
  straighten: () => void
  dispose: () => void
}

/** A lesson that lives in one 3D scene: its stops, the scene, and the time that runs in both. The sim brings the words and the panels. */
const { picture, labels, exploring, tick, load, tour, explorer } = defineProps<{
  title: string
  startAt?: number
  /** What the picture shows, for people who can't see it. */
  description: string
  tour: Tour
  explorer: Pick<Explorer, 'depth' | 'go' | 'enter' | 'zoomed'> & { depths: readonly { name: string }[] }
  exploring: boolean
  picture: Picture
  labels: readonly Label[]
  /** Lets time pass in the lesson. */
  tick: (seconds: number) => void
  /** Downloads the scene. */
  load: () => Promise<(host: HTMLElement, options: { calm: boolean, onZoom: (zoom: number) => void }) => LessonScene>
}>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number] }>()
defineSlots<{ panel: () => unknown, explore: () => unknown }>()

const calm = useReducedMotion()
const lesson = useTemplateRef('lesson')
defineExpose({ visit: (index: number) => lesson.value!.visit(index) })

const scope = getCurrentScope()!
async function loadPicture() {
  const create = await load()
  return (host: HTMLElement) => {
    const scene = create(host, { calm, onZoom: zoom => exploring && explorer.zoomed(zoom) })
    scope.run(() => {
      watch(() => picture, scene.show, { immediate: true })
      watch(() => labels, scene.setLabels, { immediate: true })
      watch(() => [picture.view, tour.index.value, exploring], scene.straighten)
    })
    return scene
  }
}

// Time also runs when the browser can't draw the picture, so the numbers still work.
const frame = useTemplateRef('frame')
let frames: ReturnType<typeof createFrames> | undefined
onMounted(() => {
  frames = createFrames(frame.value!, tick)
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
    :depths="explorer.depths.map(({ name }) => name)"
    :depth="explorer.depth.value"
    @reached="(step, steps) => emit('reached', step, steps)"
    @explore="explorer.enter()"
    @go="depth => explorer.go(depth)"
  >
    <template #picture>
      <div
        ref="frame"
        class="grid"
      >
        <LessonPicture
          :label="description"
          :load="loadPicture"
          @loaded="emit('opened')"
        />
      </div>
    </template>
    <template #panel>
      <slot name="panel" />
    </template>
    <template #explore>
      <slot name="explore" />
    </template>
  </LessonTour>
</template>
