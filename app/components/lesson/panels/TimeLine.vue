<script setup lang="ts">
/** Moves through time: drag it, or press play. */
const position = defineModel<number>({ required: true })
const playing = defineModel<boolean>('playing', { required: true })
const { last } = defineProps<{ last: number, moment: string, result: string }>()

const id = useId()
const SECONDS_PER_STEP = 0.42
let timer: ReturnType<typeof setInterval> | undefined

const stop = () => clearInterval(timer)
watch(playing, (now) => {
  stop()
  if (!now) return
  timer = setInterval(() => {
    // Nobody is watching a hidden tab, so wait for them.
    if (document.hidden) return
    if (position.value < last) position.value++
    else playing.value = false
  }, SECONDS_PER_STEP * 1000)
}, { immediate: true })
onBeforeUnmount(stop)

const atEnd = computed(() => position.value === last)
const playOrPause = () => {
  if (!playing.value && atEnd.value) position.value = 0
  playing.value = !playing.value
}
const move = (event: Event) => {
  playing.value = false
  position.value = Number((event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
    <LessonButton
      class="px-3.5"
      @click="playOrPause"
    >
      {{ playing ? 'Pause' : atEnd ? 'Replay' : 'Play' }}
    </LessonButton>
    <div>
      <label
        :for="id"
        class="flex justify-between gap-2.5 text-sm text-muted"
      >
        <span>{{ moment }}</span>
        <b class="text-default">{{ result }}</b>
      </label>
      <input
        :id="id"
        type="range"
        min="0"
        :max="last"
        :value="position"
        class="block h-6.5 w-full accent-primary"
        @input="move"
      >
    </div>
  </div>
</template>
