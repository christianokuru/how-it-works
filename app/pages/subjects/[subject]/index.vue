<script setup lang="ts">
import { findSubject, readyIn } from '#shared/subjects'

const subject = findSubject(String(useRoute().params.subject))
if (!subject) throw createError({ statusCode: 404, statusMessage: 'Subject not found', fatal: true })

const topicNames = subject.topics.map(topic => topic.title.toLowerCase())
usePageMeta({
  title: `${subject.title} topics`,
  description: `Go inside ${subject.title.toLowerCase()} and see how it works: ${topicNames.slice(0, 5).join(', ')} and more.`,
})
</script>

<template>
  <UContainer
    v-if="subject"
    class="pt-4 pb-16"
  >
    <SubjectHeader
      :title="subject.title"
      :back="{ to: '/subjects', name: 'Subjects' }"
    >
      Choose a main topic.
    </SubjectHeader>
    <SubjectTopics :subject="subject" />
    <SubjectTryOpen v-if="!readyIn(subject.topics).length" />
  </UContainer>
</template>
