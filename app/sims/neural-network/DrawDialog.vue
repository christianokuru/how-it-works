<script setup lang="ts">
import { toPixels, traceStrokes } from './handwriting'
import type { Spot } from './handwriting'

/** A pad for the visitor's own digit. The drawing never leaves the device. */
const emit = defineEmits<{ send: [pixels: Float32Array] }>()
const SIZE = 320
const LINE = 26

const dialog = useTemplateRef('dialog')
const pad = useTemplateRef('pad')
const strokes = ref<Spot[][]>([])
let current: Spot[] | null = null

const redraw = () => {
  const pen = pad.value!.getContext('2d')!
  pen.clearRect(0, 0, SIZE, SIZE)
  pen.strokeStyle = getComputedStyle(pad.value!).color
  pen.lineWidth = LINE
  traceStrokes(pen, strokes.value)
}

const spotOf = (event: PointerEvent): Spot => {
  const box = pad.value!.getBoundingClientRect()
  return [(event.clientX - box.left) / box.width * SIZE, (event.clientY - box.top) / box.height * SIZE]
}

const press = (event: PointerEvent) => {
  pad.value!.setPointerCapture(event.pointerId)
  strokes.value.push([spotOf(event)])
  current = strokes.value.at(-1)!
  redraw()
}
const move = (event: PointerEvent) => {
  if (!current) return
  current.push(spotOf(event))
  redraw()
}
const lift = () => {
  current = null
}
const clear = () => {
  strokes.value = []
  redraw()
}
const send = () => {
  emit('send', toPixels(strokes.value))
  dialog.value!.close()
}

defineExpose({
  open() {
    clear()
    dialog.value!.showModal()
  },
})
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="draw-title"
    class="m-auto w-[min(340px,92vw)] rounded-2xl border border-accented bg-muted p-4 text-default backdrop:bg-black/70"
  >
    <h2
      id="draw-title"
      class="mb-1 text-xl font-semibold text-highlighted"
    >
      Draw a digit, 0 to 9
    </h2>
    <p class="text-muted">
      Make it big and use one finger.
    </p>
    <canvas
      ref="pad"
      :width="SIZE"
      :height="SIZE"
      class="my-2.5 block aspect-square w-full cursor-crosshair touch-none rounded-lg bg-default text-default"
      @pointerdown="press"
      @pointermove="move"
      @pointerup="lift"
      @pointercancel="lift"
    />
    <div class="flex gap-2 *:flex-1">
      <LessonButton @click="clear">
        Clear
      </LessonButton>
      <LessonButton @click="dialog!.close()">
        Cancel
      </LessonButton>
      <LessonButton
        look="main"
        :disabled="!strokes.length"
        @click="send"
      >
        Send it in
      </LessonButton>
    </div>
  </dialog>
</template>
