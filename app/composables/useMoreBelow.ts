import type { Ref } from 'vue'

/** Less than this is not worth a hint. */
const WORTH_SCROLLING = 14

/** Knows when a box has more in it than you can see, so the visitor never misses the end. */
export function useMoreBelow(box: Readonly<Ref<HTMLElement | null>>) {
  const hasMore = ref(false)
  const calm = useReducedMotion()
  let watching: MutationObserver | undefined
  let resizing: ResizeObserver | undefined

  const check = () => {
    const element = box.value
    if (element) hasMore.value = element.scrollHeight - element.scrollTop - element.clientHeight > WORTH_SCROLLING
  }

  onMounted(() => {
    const element = box.value!
    watching = new MutationObserver(check)
    watching.observe(element, { childList: true, subtree: true, characterData: true })
    resizing = new ResizeObserver(check)
    resizing.observe(element)
    element.addEventListener('scroll', check, { passive: true })
    check()
  })
  onBeforeUnmount(() => {
    watching?.disconnect()
    resizing?.disconnect()
  })

  return {
    hasMore,
    showMore: () => box.value?.scrollTo({ top: box.value.scrollHeight, behavior: calm ? 'auto' : 'smooth' }),
    toTop: () => box.value?.scrollTo({ top: 0 }),
  }
}
