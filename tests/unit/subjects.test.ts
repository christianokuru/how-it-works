import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { findLesson, findTopic, firstReady, isReady, readyFirst, readyIn, subjects } from '#shared/subjects'

const topics = subjects.flatMap(subject => subject.topics)
const lessons = topics.flatMap(topic => topic.lessons)
const ready = readyIn(topics)

const areUniqueSlugs = (slugs: string[]) => new Set(slugs).size === slugs.length && slugs.every(slug => /^[a-z0-9-]+$/.test(slug))

describe('subjects', () => {
  it('have unique, link-friendly addresses', () => {
    expect(areUniqueSlugs(subjects.map(({ slug }) => slug))).toBe(true)
    for (const subject of subjects) expect(areUniqueSlugs(subject.topics.map(({ slug }) => slug))).toBe(true)
    expect(areUniqueSlugs(ready.map(({ slug }) => slug))).toBe(true)
  })

  it('ask every lesson as a question, once', () => {
    expect(lessons.filter(({ title }) => !/^[A-Z].+\?$/.test(title))).toEqual([])
    expect(new Set(lessons.map(({ title }) => title)).size).toBe(lessons.length)
  })

  it('only call a lesson ready when its sim, written text and share picture exist', () => {
    for (const { sim, slug } of ready) {
      for (const file of [`app/sims/${sim}/Sim.vue`, `app/sims/${sim}/written.ts`, `public/share/${slug}.jpg`]) expect(existsSync(file), file).toBe(true)
    }
  })

  it('are all free during early access', () => {
    expect(ready.every(({ access }) => access === 'free')).toBe(true)
  })
})

describe('finding things', () => {
  it('knows where a lesson belongs', () => {
    const found = findLesson('how-a-neural-network-works')
    expect([found?.subject.title, found?.topic.title]).toEqual(['Computer', 'Artificial intelligence'])
    expect(findLesson('missing')).toBeUndefined()
  })

  it('only finds a topic inside its own subject', () => {
    expect(findTopic('physics', 'light-and-optics')?.topic.title).toBe('Light and optics')
    expect(findTopic('biology', 'light-and-optics')).toBeUndefined()
  })

  it('puts topics with something to open first', () => {
    const [first] = readyFirst([...topics].reverse())
    expect(first?.lessons.some(isReady)).toBe(true)
    expect(isReady(firstReady)).toBe(true)
  })
})
