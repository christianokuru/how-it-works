<script setup lang="ts">
import { fineAmps, ohms, volts } from '../../electricity/units'
import { useLab } from '../lab'

/** R = V ÷ I, with what the meters say right now. */
const { hidden = false } = defineProps<{ hidden?: boolean }>()
const { push, flow } = useLab()
</script>

<template>
  <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[clamp(20px,6vw,26px)] font-semibold">
    <LessonPanelsBigNumber note="push, V">
      {{ volts(push) }}
    </LessonPanelsBigNumber>
    ÷
    <LessonPanelsBigNumber note="current, I">
      {{ fineAmps(flow.current) }}
    </LessonPanelsBigNumber>
    =
    <LessonPanelsBigNumber
      note="resistance, R"
      class="text-primary"
    >
      {{ hidden ? '?' : ohms(push / flow.current) }}
    </LessonPanelsBigNumber>
  </div>
</template>
