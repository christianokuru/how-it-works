<script setup lang="ts">
/** What each part of a torch cell does, next to the glass cell the visitor knows. */
const emit = defineEmits<{ tapped: [] }>()
const jobs = {
  can: 'The can is the zinc plate. It slowly dissolves while you use the cell. That’s why very old cells leak.',
  paste: 'The paste holds water and a salt. Its ions carry the current inside, but it can’t spill.',
  mix: 'This is manganese dioxide with carbon powder. It takes the electrons in, so it does the copper ions’ job.',
  rod: 'Carbon conducts, and it doesn’t dissolve. It brings the electrons from the + end to the black mix.',
} as const
type Part = keyof typeof jobs
const part = ref<Part | null>(null)
watch(part, () => emit('tapped'))
const options: { value: Part, name: string }[] = [
  { value: 'can', name: 'Zinc can' }, { value: 'paste', name: 'Paste' }, { value: 'mix', name: 'Black mix' }, { value: 'rod', name: 'Carbon rod' },
]
</script>

<template>
  <div>
    <LessonPanelsChoiceRow
      v-model="part"
      class="flex-wrap *:min-w-[40%]"
      :options="options"
    />
    <p
      class="mt-1.5 min-h-11 text-[15px]"
      role="status"
    >
      {{ part ? jobs[part] : '' }}
    </p>
  </div>
</template>
