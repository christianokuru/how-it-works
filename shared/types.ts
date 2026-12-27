export type LessonAccess = 'free' | 'pro'

/** ready: can be opened. building: next in line. soon: planned. */
export type LessonStatus = 'ready' | 'building' | 'soon'

export interface Lesson {
  slug: string
  /** Always a "How does…" question, the way a beginner would ask it. */
  title: string
  /** One plain sentence: what you will see happen. */
  summary: string
  access: LessonAccess
  status: LessonStatus
  /** The folder in `app/sims` that holds its sim. Planned lessons don't have one yet. */
  sim?: string
}

/** Everything a lesson says, for search engines, screen readers and people who would rather read. */
export interface WrittenLesson {
  parts: { title: string, stops: WrittenStop[] }[]
  credits: string
}

/** The text may hold simple markup, and only ever comes from this repo. */
export interface WrittenStop {
  title: string
  text: string
  why?: { question: string, answer: string }
}
