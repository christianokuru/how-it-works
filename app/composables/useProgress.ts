export interface Progress {
  step: number
  steps: number
  finished: boolean
}

const KEY = 'progress'

/** Private browsing and full storage can make this fail. The lesson matters more than remembering it. */
function read(): Record<string, Progress> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  }
  catch {
    return {}
  }
}

/** How far the visitor got in each lesson. It stays on their device. */
export function useProgress() {
  const progress = useState<Record<string, Progress>>(KEY, () => ({}))
  // The page was written without knowing the visitor, so their progress can only appear once it is alive.
  onMounted(() => progress.value = read())

  return {
    progress: readonly(progress),
    savedIn: (slug: string): Progress | undefined => read()[slug],
    save(slug: string, step: number, steps: number) {
      const finished = step === steps || Boolean(progress.value[slug]?.finished)
      progress.value = { ...progress.value, [slug]: { step, steps, finished } }
      try {
        localStorage.setItem(KEY, JSON.stringify(progress.value))
      }
      catch { /* See above: carry on without it. */ }
    },
  }
}
