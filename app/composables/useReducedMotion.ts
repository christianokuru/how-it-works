/** True when the visitor asked their device for less movement. */
export const useReducedMotion = () =>
  import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches
