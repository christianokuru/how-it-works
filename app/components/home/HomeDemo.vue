<script setup lang="ts">
import DrawPad from '~/sims/neural-network/DrawPad.vue'
import { toPixels } from '~/sims/neural-network/handwriting'
import type { Spot } from '~/sims/neural-network/handwriting'

/** The visitor draws a digit, and a network that just learned on their device reads it. */
const { lessonPath } = defineProps<{ lessonPath: string }>()

type Reader = typeof import('~/sims/neural-network/reader')
const reader = shallowRef<Reader>()
const failed = ref(false)
const strokes = ref<Spot[][]>([])
/** The drawing the visitor sent in, as 64 pixels. */
const sent = shallowRef<Float32Array | null>(null)
let leaveTraining = () => {}
let left = false

/** Nothing is downloaded or trained until someone wants to play. It costs data and battery. */
async function wakeNetwork() {
  if (reader.value) return
  failed.value = false
  try {
    const loaded = await import('~/sims/neural-network/reader')
    if (left || reader.value) return
    reader.value = loaded
    leaveTraining = loaded.joinTraining()
  }
  catch {
    failed.value = true
  }
}
watch(strokes, (now, before) => now.length > before.length && wakeNetwork())
onBeforeUnmount(() => {
  left = true
  leaveTraining()
})

const isTrained = computed(() => reader.value?.isTrained.value ?? false)
const trainedShare = computed(() => reader.value?.trainedShare.value ?? 0)
const reading = computed(() => sent.value && isTrained.value ? reader.value!.readDigit(sent.value) : null)

const send = () => {
  sent.value = toPixels(strokes.value)
  wakeNetwork()
}
const drawAgain = () => {
  strokes.value = []
  sent.value = null
}
const asPercent = (share: number) => Math.round(share * 100)
</script>

<template>
  <div class="rounded-2xl border border-default bg-muted p-3 min-h-96">
    <div v-if="!sent">
      <div class="relative">
        <DrawPad
          v-model="strokes"
          aria-label="Drawing pad"
          class="w-full bg-default"
        />
        <p
          v-if="!strokes.length"
          class="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-2 font-semibold text-warning"
        >
          <UIcon
            name="i-lucide-pointer"
            class="size-7"
          />
          Draw a digit here, 0 to 9
        </p>
      </div>
      <div class="mt-3 flex gap-2 *:flex-1">
        <LessonButton
          :disabled="!strokes.length"
          @click="drawAgain"
        >
          Clear
        </LessonButton>
        <LessonButton
          look="main"
          :disabled="!strokes.length"
          @click="send"
        >
          Read it
        </LessonButton>
      </div>
    </div>

    <div
      v-else
      class="grid gap-3"
    >
      <div class="flex items-center gap-4">
        <figure class="w-28 shrink-0 text-[13px] leading-tight text-muted">
          <LessonPanelsPixelGrid
            :values="sent"
            kind="brightness"
            class="mb-1.5 w-full"
          />
          <figcaption>Your drawing, as the network gets it: 64 pixels</figcaption>
        </figure>
        <div
          role="status"
          class="min-w-0 flex-1"
        >
          <template v-if="failed">
            <p class="font-semibold text-highlighted">
              The network didn’t load
            </p>
            <p class="mt-1 text-muted">
              Check your connection, then try again.
            </p>
          </template>
          <template v-else-if="!reading">
            <p class="font-semibold text-highlighted">
              Still learning
            </p>
            <p class="mt-1 text-muted">
              It’s practising on 1,000 other drawings first.
            </p>
          </template>
          <template v-else>
            <p class="text-highlighted">
              It says
              <b class="block text-7xl leading-none font-semibold text-primary">{{ reading.digit }}</b>
            </p>
            <p class="mt-2 text-muted">
              {{ asPercent(reading.chance) }}% sure
            </p>
          </template>
        </div>
      </div>

      <LessonButton
        v-if="failed"
        look="main"
        @click="wakeNetwork"
      >
        Try again
      </LessonButton>
      <LessonPanelsShareBar
        v-else-if="!reading"
        :share="trainedShare"
      />
      <template v-else>
        <p>
          It had never seen your handwriting. It learned from 1,000 other drawings, on this device, just now.
        </p>
        <p class="text-sm text-muted">
          Wrong? That happens. It reads about {{ asPercent(reading.score) }} in 100 correctly, and you can teach it in the lesson.
        </p>
        <p class="text-xl font-semibold text-highlighted">
          Want to see how it knew?
        </p>
        <div class="flex gap-2 *:flex-1">
          <LessonButton @click="drawAgain">
            Draw another
          </LessonButton>
          <LessonButton
            look="main"
            :to="lessonPath"
          >
            Go inside
          </LessonButton>
        </div>
      </template>
    </div>
  </div>
</template>
