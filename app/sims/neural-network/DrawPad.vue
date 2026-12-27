<script setup lang="ts">
import { traceStrokes } from './handwriting'
import type { Spot } from './handwriting'

/** A square to draw a digit in. The drawing never leaves the device. */
const strokes = defineModel<Spot[][]>({ required: true })
const SIZE = 320
const LINE = 26

const pad = useTemplateRef('pad')
let current: Spot[] | null = null

const redraw = () => {
  const pen = pad.value!.getContext('2d')!
  pen.clearRect(0, 0, SIZE, SIZE)
  pen.strokeStyle = getComputedStyle(pad.value!).color
  pen.lineWidth = LINE
  traceStrokes(pen, strokes.value)
}
watch(strokes, redraw)

const spotOf = (event: PointerEvent): Spot => {
  const box = pad.value!.getBoundingClientRect()
  return [(event.clientX - box.left) / box.width * SIZE, (event.clientY - box.top) / box.height * SIZE]
}

const press = (event: PointerEvent) => {
  pad.value!.setPointerCapture(event.pointerId)
  current = [spotOf(event)]
  strokes.value = [...strokes.value, current]
}
const move = (event: PointerEvent) => {
  if (!current) return
  current.push(spotOf(event))
  redraw()
}
const lift = () => {
  current = null
}
</script>

<template>
  <canvas
    ref="pad"
    :width="SIZE"
    :height="SIZE"
    class="block aspect-square cursor-crosshair touch-none rounded-lg text-default"
    @pointerdown="press"
    @pointermove="move"
    @pointerup="lift"
    @pointercancel="lift"
  />
</template>
