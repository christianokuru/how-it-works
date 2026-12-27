<script setup lang="ts">
import type { Things } from './lab'
import { useLab } from './lab'
import AtomPanel from './panels/AtomPanel.vue'
import CompassPanel from './panels/CompassPanel.vue'
import HeatPanel from './panels/HeatPanel.vue'
import LinedUp from './panels/LinedUp.vue'
import MagnetSlider from './panels/MagnetSlider.vue'
import PullRows from './panels/PullRows.vue'

const { depth } = defineProps<{ depth: number }>()
const lab = useLab()
const { way, things } = lab
const kind = computed({ get: () => lab.kind.value, set: next => lab.useNail(next) })
const thing = computed({ get: () => things.value, set: next => lab.use(next) })
const options: { value: Things, name: string }[] = [{ value: 'iron', name: 'Nail' }, { value: 'magnet', name: 'Magnet' }, { value: 'compasses', name: 'Compasses' }]
const words = [
  { title: 'On the table', text: 'Tap the magnet to turn it round. Tap the nail to go inside.' },
  { title: 'Domains in the nail', text: 'Move the magnet, turn it round, or swap iron for steel.' },
  { title: 'Atoms of iron', text: 'Tap an atom to turn it, and change the heat.' },
] as const
</script>

<template>
  <div>
    <LessonText v-bind="words[depth]!" />
    <template v-if="depth === 0">
      <LessonPanelsChoiceRow
        v-model="thing"
        class="mt-2"
        :options="options"
      />
      <CompassPanel
        v-if="things === 'compasses'"
        class="mt-2"
      />
      <template v-else>
        <MagnetSlider />
        <PullRows />
      </template>
    </template>
    <template v-else-if="depth === 1">
      <LessonPanelsChoiceRow
        v-model="kind"
        class="mt-2"
        :options="[{ value: 'iron', name: 'Iron' }, { value: 'steel', name: 'Steel' }]"
      />
      <LessonPanelsChoiceRow
        v-model="way"
        class="mt-2"
        :options="[{ value: 1, name: 'North faces it' }, { value: -1, name: 'South faces it' }]"
      />
      <MagnetSlider />
      <LinedUp />
    </template>
    <template v-else>
      <HeatPanel />
      <AtomPanel class="mt-2" />
    </template>
  </div>
</template>
