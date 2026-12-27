<script setup lang="ts">
import type { Explorer } from '../core/explorer'
import type { Label } from '../core/labels'
import SceneLesson from '../core/SceneLesson.vue'
import type { Tour } from '../core/tour'
import type { Crowd } from './crowd'
import type { Live, Picture } from './picture'
import type { Tapped } from './scene'

/** An electricity lesson, with the 3D torch as its scene. */
const { live, biggest } = defineProps<{
  title: string
  startAt?: number
  tour: Tour
  explorer: Pick<Explorer, 'depth' | 'go' | 'enter' | 'zoomed'> & { depths: readonly { name: string }[] }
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

const lesson = useTemplateRef('lesson')
defineExpose({ visit: (index: number) => lesson.value!.visit(index) })

async function load() {
  const { createScene } = await import('./scene')
  return (host: HTMLElement, options: { calm: boolean, onZoom: (zoom: number) => void }) =>
    createScene(host, { ...options, live, biggest, onTap: tapped => emit('touched', tapped) })
}
</script>

<template>
  <SceneLesson
    ref="lesson"
    description="3D torch: a battery, a switch and a bulb, joined by copper wire. Drag to look around."
    :title="title"
    :start-at="startAt"
    :tour="tour"
    :explorer="explorer"
    :exploring="exploring"
    :picture="picture"
    :labels="labels"
    :tick="tick"
    :load="load"
    @opened="emit('opened')"
    @reached="(step, steps) => emit('reached', step, steps)"
  >
    <template #panel>
      <slot name="panel" />
    </template>
    <template #explore>
      <slot name="explore" />
    </template>
  </SceneLesson>
</template>
