<script setup lang="ts">
import { subjects } from '#shared/subjects'

usePageMeta({
  title: 'Subjects',
  description: 'Physics, chemistry, biology and computer. Choose a subject, then a topic, and go inside it to see how it works.',
})
</script>

<template>
  <UContainer class="pt-4 pb-16">
    <SubjectHeader
      title="Subjects"
      :back="{ to: '/', name: 'Home' }"
    >
      What do you want to go inside?
    </SubjectHeader>
    <SubjectCards :subjects="subjects" />
  </UContainer>
</template>
