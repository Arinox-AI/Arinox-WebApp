import { useSyncExternalStore } from 'react'

/* The visitor's reduced-motion setting. framer-motion's own hook answers during
   hydration, so the first render differs from the prerendered HTML and React
   rebuilds the page. This one says false until hydration is done, then updates. */
const query = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')
const subscribe = (fn) => {
  const q = query()
  q?.addEventListener?.('change', fn)
  return () => q?.removeEventListener?.('change', fn)
}
export const useReducedMotion = () => useSyncExternalStore(subscribe, () => Boolean(query()?.matches), () => false)
