<script setup lang="ts">
import { createFrames } from '../core/frames'
import type { Label } from '../core/labels'
import type { Tour } from '../core/tour'
import type { Crowd } from './crowd'
import { depths } from './explore'
import type { Explorer } from './explore'
import type { Live, Picture } from './picture'
import type { Tapped, TorchScene } from './scene'

/** An electricity lesson: its stops, the 3D torch, and the time that runs in both. The sim brings the words and the panels. */
const { picture, labels, exploring, live, biggest, tick, tour, explorer } = defineProps<{
  title: string
  startAt?: number
  tour: Tour
  explorer: Explorer
  exploring: boolean
  picture: Picture
  labels: readonly Label[]
  live: Live
  /** The biggest crowd the lesson draws. */
  biggest: Crowd
  /** Lets time pass in the lesson. */
  tick: (seconds: number) => void
}>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number], touched: [tapped: Tapped] }>()
defineSlots<{ panel: () => unknown, explore: () => unknown }>()

const calm = useReducedMotion()
const lesson = useTemplateRef('lesson')
defineExpose({ visit: (index: number) => lesson.value!.visit(index) })

const scope = getCurrentScope()!
async function loadPicture() {
  const { createScene } = await import('./scene')
  return (host: HTMLElement): TorchScene => {
    const torch = createScene(host, {
      calm,
      live,
      biggest,
      onTap: tapped => emit('touched', tapped),
      onZoom: zoom => exploring && explorer.zoomed(zoom),
    })
    scope.run(() => {
      watch(() => picture, torch.show, { immediate: true })
      watch(() => labels, torch.setLabels, { immediate: true })
      watch(() => [picture.view, tour.index.value, exploring], torch.straighten)
    })
    return torch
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
    :depths="depths.map(({ name }) => name)"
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
          label="3D torch: a battery, a switch and a bulb, joined by copper wire. Drag to look around."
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
