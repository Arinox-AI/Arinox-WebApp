import { useSyncExternalStore } from 'react'

/* One pause switch for every light field on the site, kept while browsing. */
let paused = false
const listeners = new Set()
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const toggle = () => { paused = !paused; listeners.forEach((fn) => fn()) }

export function useMotionPause() {
  return [useSyncExternalStore(subscribe, () => paused, () => false), toggle]
}
