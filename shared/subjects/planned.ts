import type { PlannedLesson } from '../types'

/** Lists lessons we have not built yet, by the question each one will answer. */
export const planned = (...titles: string[]): PlannedLesson[] => titles.map(title => ({ status: 'planned', title }))
