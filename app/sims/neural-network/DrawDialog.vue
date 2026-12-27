<script setup lang="ts">
import DrawPad from './DrawPad.vue'
import { toPixels } from './handwriting'
import type { Spot } from './handwriting'

/** Asks for the visitor's own digit, on top of the lesson. */
const emit = defineEmits<{ send: [pixels: Float32Array] }>()

const dialog = useTemplateRef('dialog')
const strokes = ref<Spot[][]>([])

const clear = () => {
  strokes.value = []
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
    <DrawPad
      v-model="strokes"
      class="my-2.5 w-full bg-default"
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
