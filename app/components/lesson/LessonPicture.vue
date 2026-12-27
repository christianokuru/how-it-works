<script setup lang="ts">
/** The 3D picture of a lesson. It loads late, cleans up when the visitor leaves, and says so when the browser can't draw it. */
const { label, start = true, load } = defineProps<{
  /** What the picture shows, for people who can't see it. */
  label: string
  /** There is something to draw. */
  start?: boolean
  /** Downloads the scene. What it returns puts the scene into an element. */
  load: () => Promise<(host: HTMLElement) => { dispose: () => void }>
}>()

/** Everything the picture needs has been downloaded, or it can't be drawn. */
const emit = defineEmits<{ loaded: [] }>()

const host = useTemplateRef('host')
const failed = ref(false)
let scene: { dispose: () => void } | undefined
let left = false

async function draw() {
  try {
    const create = await load()
    if (!left) scene = create(host.value!)
  }
  catch {
    // Every number still works without the picture, so the lesson goes on.
    failed.value = true
  }
  if (!left) emit('loaded')
}

onMounted(() => watch(() => start, now => now && draw(), { immediate: true }))
onBeforeUnmount(() => {
  left = true
  scene?.dispose()
})
</script>

<template>
  <div
    ref="host"
    role="img"
    :aria-label="label"
    class="relative cursor-grab touch-none overflow-hidden bg-default [&>canvas]:absolute [&>canvas]:inset-0"
  >
    <p
      v-if="failed"
      class="absolute inset-0 grid place-content-center p-6 text-center text-muted"
    >
      Your browser can’t show the 3D picture. The numbers below still work, and the whole lesson is written out under them.
    </p>
  </div>
</template>
