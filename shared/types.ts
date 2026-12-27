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
}
