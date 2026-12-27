import type { Lesson } from '#shared/types'

/**
 * The only place that decides whether a lesson can be opened.
 * Everything is free today. When the paywall arrives, this will ask the server.
 */
export function useAccess() {
  const canOpen = (lesson: Lesson) => lesson.access === 'free'
  return { canOpen }
}
