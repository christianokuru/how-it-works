import type { Lesson, ReadyLesson, Subject, Topic } from '../types'
import { biology } from './biology'
import { chemistry } from './chemistry'
import { computer } from './computer'
import { physics } from './physics'

export const subjects: readonly Subject[] = [physics, chemistry, biology, computer]

export const isReady = (lesson: Lesson): lesson is ReadyLesson => lesson.status === 'ready'
export const readyIn = (topics: readonly Topic[]): ReadyLesson[] => topics.flatMap(topic => topic.lessons).filter(isReady)

/** Topics with something to open come first, so nobody has to hunt for them. */
export const readyFirst = (topics: readonly Topic[]) =>
  [...topics].sort((a, b) => Number(readyIn([b]).length > 0) - Number(readyIn([a]).length > 0))

export const pathOf = {
  subject: (subject: Subject) => `/subjects/${subject.slug}`,
  topic: (subject: Subject, topic: Topic) => `/subjects/${subject.slug}/${topic.slug}`,
  lesson: (lesson: ReadyLesson) => `/lessons/${lesson.slug}`,
}

export const findSubject = (slug: string) => subjects.find(subject => subject.slug === slug)

export function findTopic(subjectSlug: string, topicSlug: string) {
  const subject = findSubject(subjectSlug)
  const topic = subject?.topics.find(({ slug }) => slug === topicSlug)
  return subject && topic ? { subject, topic } : undefined
}

/** A lesson that can be opened, with the subject and topic it belongs to. */
export function findLesson(slug: string) {
  for (const subject of subjects) {
    for (const topic of subject.topics) {
      const lesson = readyIn([topic]).find(ready => ready.slug === slug)
      if (lesson) return { subject, topic, lesson }
    }
  }
}

/** The lesson to suggest where nothing is ready yet. */
export const firstReady = readyIn(subjects.flatMap(subject => subject.topics))[0]!
