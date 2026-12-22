import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { Pause, Play } from 'lucide-react'
import { createGrain, fit, grains } from '../../lib/grain'
import { useMotionPause } from '../../lib/useMotionPause'

export function PauseMotion({ className = '' }) {
  const still = useReducedMotion()
  const [paused, toggle] = useMotionPause()
  if (still) return null
  return (
    <button type="button" className={`hm-pause ${className}`} aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={toggle}>
      {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
    </button>
  )
}

/* One at a time, in the quiet moments after the page has loaded */
let queue = null
const whenQuiet = (job) => {
  queue ??= new Promise((go) => (document.readyState === 'complete' ? go() : window.addEventListener('load', go, { once: true })))
  queue = queue.then(() => new Promise((next) => {
    const run = () => { job(); setTimeout(next, 120) }
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 600 })
    else setTimeout(run, 60)
  }))
}

/* A grain sculpture behind one section: first child of a `relative` section,
   which turns dark around it (home.css). `side`: "right" beside the text,
   "back" behind a film or photo, "foot" under centred text, "full" its own box.
   `text`: the word for "number", the picture for "mask". `pause`: false where the
   page has one pause button for everything. Decorative. */
export function PageField({ shape, text, side = 'right', pause = true }) {
  const still = useReducedMotion()
  const [paused] = useMotionPause()
  const canvas = useRef(null)
  const box = useRef(null)
  const keepTime = useRef({ clock: 6, journey: 0 })

  useEffect(() => {
    const el = canvas.current
    if (!el || typeof ResizeObserver !== 'function' || typeof IntersectionObserver !== 'function') return undefined
    const frozen = still || paused
    const run = keepTime.current
    let field = null, count = 0
    let w = 0, h = 0, last = 0, frame = 0, seen = false, live = true

    const paint = () => {
      if (!field || !w || !h) return
      const shown = grains(shape, count, text)
      const dust = grains('dust', count)
      if (!shown.data || !dust.data) return
      const host = el.getBoundingClientRect()
      const r = box.current.getBoundingClientRect()
      const b = { l: r.left - host.left, t: r.top - host.top }
      const to = {
        grains: shown,
        view: fit(shape, { w: r.width, h: r.height }),
        cx: b.l + r.width / 2,
        cy: b.t + r.height / 2,
        keep: side === 'foot' ? [-1e5, b.t - 10, 1e5, 1e5] : side === 'full' ? null : [b.l - 20, -1e5, 1e5, 1e5],
      }
      const at = { time: run.clock }
      if (run.journey >= 1) field.draw({ from: to, ...at })
      else field.draw({ from: { ...to, grains: dust, light: 0.7 }, to, mix: run.journey, ...at })
    }
    const measure = () => {
      w = el.clientWidth
      h = el.clientHeight
      if (!w || !h) return
      if (!field) { // as many grains as the space can hold
        const r = box.current.getBoundingClientRect()
        const area = r.width * r.height
        count = window.innerWidth < 700 ? 11000 : area > 260000 ? 40000 : area > 150000 ? 30000 : 20000
        field = createGrain(el, count)
        if (!field) return
      }
      field.resize(w, h)
      if (frozen) { run.journey = 1; Promise.all([grains(shape, count, text).ready, grains('dust', count).ready]).then(() => { if (live) paint() }) }
    }
    const loop = (t) => {
      frame = 0
      if (!seen) return
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000))
      last = t
      run.clock += dt
      if (field && grains(shape, count, text).data) run.journey = Math.min(1, run.journey + dt / 1.8)
      paint()
    }
    const ro = new ResizeObserver(() => { if (field || seen) measure() })
    /* Everything slow (shaders, grains, the upload to the graphics card) happens
       long before the section is on screen, so scrolling never waits for it. */
    const prepare = () => {
      if (!live || field) return
      measure()
      if (!field || frozen) return
      Promise.all([grains(shape, count, text).ready, grains('dust', count).ready]).then(() => { if (live && !seen) paint() })
    }
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      whenQuiet(prepare)
    }, { rootMargin: '9000px' })
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) prepare()
      if (seen && !frozen && !frame) { last = performance.now(); frame = requestAnimationFrame(loop) }
    })
    near.observe(el)
    ro.observe(el)
    io.observe(el)
    return () => {
      live = false
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      near.disconnect()
      field?.end()
    }
  }, [shape, text, side, still, paused])

  return (
    <div className="pf" data-side={side} data-shape={shape}>
      <canvas ref={canvas} aria-hidden="true" />
      <div ref={box} className="pf-box" aria-hidden="true" />
      {pause && <PauseMotion className="pf-pause" />}
    </div>
  )
}
