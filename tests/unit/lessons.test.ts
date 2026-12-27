import { describe, expect, it } from 'vitest'
import { findLesson, lessons, lessonsWithPages } from '#shared/lessons'

describe('lessons', () => {
  it('have unique, link-friendly slugs', () => {
    const slugs = lessons.map(lesson => lesson.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs.every(slug => /^[a-z0-9-]+$/.test(slug))).toBe(true)
  })

  it('ask a "how" question', () => {
    expect(lessons.every(lesson => /^How .+\?$/.test(lesson.title))).toBe(true)
  })

  it('are all free during early access', () => {
    expect(lessons.every(lesson => lesson.access === 'free')).toBe(true)
  })

  it('can be found by slug', () => {
    expect(findLesson('how-a-neural-network-works')?.title).toBe('How does a neural network work?')
    expect(findLesson('missing')).toBeUndefined()
  })

  it('only give pages to lessons that are not just planned', () => {
    expect(lessonsWithPages.every(lesson => lesson.status !== 'soon')).toBe(true)
  })
})
