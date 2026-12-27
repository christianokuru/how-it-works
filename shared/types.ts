export type LessonAccess = 'free' | 'pro'

/** A lesson people can open. */
export interface ReadyLesson {
  status: 'ready'
  slug: string
  /** Always a question, the way a beginner would ask it. */
  title: string
  /** One plain sentence: what you will see happen. */
  summary: string
  access: LessonAccess
  /** The folder in `app/sims` that holds its sim. */
  sim: string
}

/** A lesson we want to build. It is only listed. */
export interface PlannedLesson {
  status: 'planned'
  title: string
  summary?: string
}

export type Lesson = ReadyLesson | PlannedLesson

/** A main topic, such as "Light and optics". Its lessons are the subtopics. */
export interface Topic {
  slug: string
  title: string
  lessons: readonly Lesson[]
  /** The folder in `app/sims` with something to try on the topic's page. */
  demo?: string
}

export interface Subject {
  slug: string
  title: string
  /** A few words on what is inside. */
  summary: string
  icon: string
  topics: readonly Topic[]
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
