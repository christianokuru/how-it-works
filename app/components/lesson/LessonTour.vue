<script setup lang="ts">
import type { Tour } from '~/sims/core/tour'

/** Takes a visitor through a lesson: its stops, their "Why?" and the way in and out of Explore. The sim brings the picture and the panels. */
const { title, tour, ready = true, startAt = 1, exploring, depths, depth, roomy = false } = defineProps<{
  title: string
  tour: Tour
  /** The sim has everything it needs, so the lesson can start. */
  ready?: boolean
  /** Where the visitor stopped last time, counting from 1. */
  startAt?: number
  exploring: boolean
  /** The levels to explore, from the whole down to its smallest part. */
  depths: readonly string[]
  depth: number
  /** Gives the words more room on tall phones. */
  roomy?: boolean
}>()
const emit = defineEmits<{ opened: [], reached: [step: number, steps: number], explore: [], go: [depth: number] }>()
defineSlots<{
  picture: () => unknown
  /** Shown until the lesson is ready. */
  loading?: () => unknown
  panel: () => unknown
  explore: () => unknown
  /** More buttons at the last stop. */
  ending?: () => unknown
}>()

const player = useTemplateRef('player')
/** The visitor just came back to where they stopped last time. */
const welcomeBack = ref(false)

const visit = (index: number) => {
  tour.visit(index)
  welcomeBack.value = false
  emit('reached', index + 1, tour.steps)
  player.value?.toTop()
}
const toggleWhy = () => {
  tour.toggleWhy()
  player.value?.toTop()
}
const explore = () => {
  emit('explore')
  player.value?.toTop()
}
defineExpose({ visit })

/** Back to the stop they left. After the last one, the tour starts again. */
const backToTour = () => visit(tour.isLast.value ? 0 : tour.index.value)

onMounted(() => watch(() => ready, (now) => {
  if (!now) return
  visit(startAt - 1)
  welcomeBack.value = startAt > 1
  emit('opened')
}, { immediate: true }))
</script>

<template>
  <LessonPlayer
    ref="player"
    :roomy="roomy"
    :title="ready && !exploring ? tour.part.value : title"
  >
    <template #action>
      <LessonButton
        class="px-3.5"
        :disabled="!ready"
        @click="exploring ? backToTour() : explore()"
      >
        {{ exploring ? 'Tour' : 'Explore' }}
      </LessonButton>
    </template>

    <template #picture>
      <slot name="picture" />
    </template>

    <template
      v-if="ready && !exploring"
      #progress
    >
      <LessonProgress
        :step="tour.index.value + 1"
        :steps="tour.steps"
      />
    </template>

    <slot
      v-if="!ready"
      name="loading"
    />
    <slot
      v-else-if="exploring"
      name="explore"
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
      <div v-show="!tour.asking.value">
        <LessonTapTip v-if="tour.stop.value.tip && tour.hinting.value">
          {{ tour.stop.value.tip }}
        </LessonTapTip>
        <slot name="panel" />
      </div>
    </template>

    <template
      v-if="ready"
      #nav
    >
      <template v-if="exploring">
        <LessonButton
          v-for="(name, level) in depths"
          :key="name"
          :pressed="level === depth"
          @click="emit('go', level)"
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
          v-if="tour.stop.value.why"
          look="gold"
          :aria-expanded="tour.asking.value"
          @click="toggleWhy"
        >
          {{ tour.asking.value ? 'Got it' : 'Why?' }}
        </LessonButton>
        <template v-if="tour.isLast.value">
          <slot name="ending" />
          <LessonButton
            look="main"
            @click="explore"
          >
            Explore
          </LessonButton>
        </template>
        <LessonButton
          v-else
          look="main"
          @click="visit(tour.index.value + 1)"
        >
          {{ tour.stop.value.next ?? 'Next' }}
        </LessonButton>
      </template>
    </template>
  </LessonPlayer>
</template>
