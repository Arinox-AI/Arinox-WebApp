/* Tells us when a page breaks or feels slow for a real visitor.
 *
 * Sends two things to POST /api/v1/reports: errors as they happen (five at most
 * per page load) and, once, when the page is left, three speed figures. No
 * cookies, no storage and no identifier; the page address goes without its query,
 * and email addresses and numbers long enough to be a phone are taken out of
 * messages. Never runs in development, tests or the prerender. */
const URL_REPORTS = '/api/v1/reports'
const MOST_ERRORS = 5
const RELOADED = 'arinox-reloaded-at'

let on = false
let sent = 0
const seen = new Set()

export const scrub = (text, most = 300) =>
  String(text ?? '')
    .replace(/([a-z]+:\/\/[^\s?#)]+)[?#][^\s:)]*/gi, '$1')
    .replace(/[^\s@()<>"']+@[^\s@()<>"']+\.[a-z]{2,}/gi, '[email]')
    .replace(/\+?\d[\d\s-]{8,}\d/g, '[number]')
    .slice(0, most)

const post = (body) => {
  try {
    fetch(URL_REPORTS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {})
  } catch { /* reporting must never break the page */ }
}

/* Noise that is not ours: browser extensions, and cross-origin errors with no detail */
const NOISE = /ResizeObserver loop|^Script error\.?$|-extension:\/\//i

export function reportError(error, where = 'window') {
  if (!on || sent >= MOST_ERRORS) return
  const message = scrub(error?.message || error || 'Unknown error')
  const stack = scrub(String(error?.stack || '').split('\n').slice(0, 6).join('\n'), 900)
  if (NOISE.test(message) || NOISE.test(stack) || seen.has(message)) return
  seen.add(message)
  sent += 1
  post({ kind: 'error', path: location.pathname, message, where, stack })
}

/* Largest paint, layout shift (worst five-second burst) and the slowest interaction */
function watchSpeed() {
  if (typeof PerformanceObserver !== 'function') return
  const speed = { lcp: null, cls: 0, inp: null }
  const path = location.pathname // the page that was loaded, wherever the visit goes next
  let burst = 0, first = 0, last = 0, done = false
  const watch = (type, each, more = {}) => {
    try {
      const o = new PerformanceObserver((list) => list.getEntries().forEach(each))
      o.observe({ type, buffered: true, ...more })
    } catch { /* not in this browser */ }
  }
  watch('largest-contentful-paint', (e) => { speed.lcp = Math.round(e.startTime) })
  watch('layout-shift', (e) => {
    if (e.hadRecentInput) return
    if (e.startTime - last > 1000 || e.startTime - first > 5000) { burst = 0; first = e.startTime }
    last = e.startTime
    burst += e.value
    speed.cls = Math.max(speed.cls, Math.round(burst * 1000) / 1000)
  })
  watch('event', (e) => { if (e.interactionId) speed.inp = Math.max(speed.inp ?? 0, Math.round(e.duration)) }, { durationThreshold: 40 })

  const hidden = document.visibilityState === 'hidden' // opened in a background tab: its timings mean nothing
  const finish = () => {
    if (done || hidden || speed.lcp === null) return
    done = true
    post({ kind: 'speed', path, small: window.innerWidth < 768, ...speed })
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') finish() })
  window.addEventListener('pagehide', finish)
}

/* A page's code can be missing because the site was updated while it was open.
   One reload fetches the new version; if that was just tried, the error screen shows. */
export function reloadOnce() {
  try {
    const before = Number(sessionStorage.getItem(RELOADED) || 0)
    if (Date.now() - before < 20000) return false
    sessionStorage.setItem(RELOADED, String(Date.now()))
  } catch {
    return false // no storage: reloading could loop
  }
  location.reload()
  return true
}

export function startSiteHealth() {
  window.addEventListener('vite:preloadError', (e) => { if (reloadOnce()) e.preventDefault() })
  if (!import.meta.env.PROD) return
  on = true
  window.addEventListener('error', (e) => { if (e.error || e.message) reportError(e.error || e.message) })
  window.addEventListener('unhandledrejection', (e) => reportError(e.reason, 'promise'))
  watchSpeed()
}
