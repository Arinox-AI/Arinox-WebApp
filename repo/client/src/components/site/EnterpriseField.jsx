import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { createGrain, fit, grains } from '../../lib/grain'
import { useMotionPause } from '../../lib/useMotionPause'
import { PauseMotion } from './PageField'

const GATHER = 1.8 // seconds for the first shape to form out of the dust
const SPARE = 320 // px the canvas reaches past the screen, above and below

/* The space a section leaves for the field, and what the field becomes there.
   `bleed`: the shape may run past its box. */
export function FieldBox({ shape, bleed, className = '' }) {
  return <div className={`fx ${className}`} aria-hidden="true" data-field={shape} data-bleed={bleed ? '' : undefined} />
}

/* The grains behind the page. Each FieldBox is a stop, and the scroll itself
   carries the grains from one sculpture to the next, at the reader's pace and in
   both directions. Decorative: the text beside it says the same.

   The canvas lies on the page and scrolls with it, so a sculpture never trails
   its section, however fast the scroll. It is a little taller than the screen and
   moves up or down only when that spare height runs low; the move and the matching
   drawing reach the screen in the same frame.

   On a phone the words run the full width, so grains flying between sections would
   cross them. There each sculpture gathers and dissolves within its own box. */
export function EnterpriseField() {
  const still = useReducedMotion()
  const [paused] = useMotionPause()
  const canvas = useRef(null)
  const clock = useRef(6)

  useEffect(() => {
    const el = canvas.current
    const page = el?.parentElement
    if (!page || typeof ResizeObserver !== 'function') return undefined
    const count = window.innerWidth < 700 ? 18000 : 52000
    // Decoration only: without WebGL the page simply goes without it.
    const field = createGrain(el, count)
    if (!field) return undefined

    let w = 0, h = 0, tall = 0, frame = 0, last = 0, gather = 0, live = true
    let lie = null // how far down the page the canvas lies
    let at = null // where we are: 1.4 is 40% of the way from stop 1 to stop 2
    let drawn = ''
    const frozen = still || paused
    const phone = window.matchMedia('(max-width: 60rem)')
    const stops = () => [...page.querySelectorAll('[data-field]')].filter((b) => b.getClientRects().length)

    /* The next stop starts to form as its section enters, and is whole once the
       section is well up the screen. */
    const where = (boxes) => {
      let s = 0
      boxes.forEach((box, i) => {
        if (!i) return
        const top = (box.closest('section') || box).getBoundingClientRect().top
        const m = Math.min(1, Math.max(0, (h * 0.96 - top) / (h * 0.78)))
        if (m > 0) s = i - 1 + m
      })
      return s
    }

    const scene = (box, top) => {
      const shape = box.dataset.field
      const r = box.getBoundingClientRect()
      const y = r.top - top
      const bleed = 'bleed' in box.dataset
      return {
        grains: grains(shape, count),
        view: fit(shape, { w: r.width, h: r.height }),
        cx: r.left + r.width / 2,
        cy: y + r.height / 2,
        keep: bleed ? null : [r.left - 24, y - 24, r.right + 24, y + r.height + 24],
        // a small box gets fewer grains, or it would fill in
        share: bleed ? 1 : Math.min(1, Math.max(0.42, (r.width * r.height) / 330000)),
      }
    }

    const clamp = (v) => Math.min(1, Math.max(0, v))
    const inPlace = (boxes, top) => {
      const dust = grains('dust', count)
      const shown = []
      boxes.forEach((box, i) => {
        const r = box.getBoundingClientRect()
        if (r.bottom < 0 || r.top > h) return
        const small = box.dataset.field.includes(':')
        const come = i ? clamp((h * 0.98 - r.top) / (h * (small ? 0.22 : 0.36))) : gather
        const go = clamp((r.bottom - 60) / Math.min(160, r.height * 0.6))
        shown.push({ box, r, small, mix: frozen ? 1 : Math.min(come, go) })
      })
      const state = shown.map(({ box, r }) => `${box.dataset.field}${grains(box.dataset.field, count).data ? 1 : 0}|${Math.round(r.top - top)}`).join() + w + tall
      if (frozen && state === drawn) return
      drawn = state
      let over = false
      for (const { box, r, small, mix } of shown) {
        const to = scene(box, top)
        if (!to.grains.data || !dust.data) continue
        const y = r.top - top
        to.keep = small ? [r.left - 8, y, r.right, y + r.height] : [r.left - 40, y, r.right + 40, y + r.height]
        if (small) to.share = 0.16
        const from = mix < 1 ? { ...to, grains: dust, light: 0.5 } : to
        field.draw({ from, to: mix < 1 ? to : null, mix, time: clock.current, share: to.share, loose: small ? 9 : 26, fade: 12, over })
        over = true
      }
      if (!over) field.clear()
    }

    const tick = (dt) => {
      const boxes = stops()
      if (!boxes.length || !w || !h) return
      const pageBox = page.getBoundingClientRect()
      const seen = -pageBox.top
      const most = Math.max(0, pageBox.height - tall)
      if (lie === null || Math.abs(seen - SPARE - lie) > SPARE * 0.55) {
        const next = Math.round(Math.min(most, Math.max(0, seen - SPARE)))
        if (next !== lie) { lie = next; el.style.transform = `translate3d(0, ${lie}px, 0)` }
      }
      const top = pageBox.top + lie
      if (phone.matches) {
        if (!frozen) clock.current += dt
        if (boxes[0] && grains(boxes[0].dataset.field, count).data) gather = frozen ? 1 : Math.min(1, gather + dt / GATHER)
        inPlace(boxes, top)
        return
      }

      const goal = where(boxes)
      if (frozen) at = Math.round(goal)
      else if (at === null) at = goal
      else {
        if (Math.abs(goal - at) > 1.2) at = goal - Math.sign(goal - at) * 1.2 // a jump link: only the last leg is flown
        at += (goal - at) * (1 - Math.exp(-dt * 9)) // evens out the notches of a mouse wheel
        if (Math.abs(goal - at) < 0.0005) at = goal
      }
      const i = Math.min(boxes.length - 1, Math.floor(at))
      let mix = at - i
      let from = scene(boxes[i], top)
      let to = boxes[i + 1] ? scene(boxes[i + 1], top) : null
      if (!frozen) clock.current += dt

      if (!from.grains.data) return
      if (!mix || !to?.grains.data) { to = null; mix = 0 }
      let share = to ? from.share + (to.share - from.share) * mix : from.share
      if (gather < 1) { // the page opens with the first shape forming
        gather = frozen ? 1 : Math.min(1, gather + dt / GATHER)
        const dust = grains('dust', count)
        if (gather < 1 && dust.data && !to) {
          to = from; mix = gather
          from = { ...to, grains: dust, keep: null, light: 0.7 }
          share = to.share
        }
      }

      // Nothing moves while frozen, so only draw when the page did.
      const state = `${from.grains.key}|${Math.round(from.cx)}|${Math.round(from.cy)}|${w}|${tall}`
      if (frozen && state === drawn) return
      drawn = state
      field.draw({ from, to, mix, time: clock.current, share })
    }

    const measure = () => {
      h = window.innerHeight
      const wide = page.clientWidth, high = Math.min(h + SPARE * 2, page.offsetHeight)
      if (wide !== w || high !== tall) { // a new canvas is slow: only when the size really changed
        w = wide; tall = high
        el.style.height = `${tall}px`
        field.resize(w, tall)
        lie = null
      }
      drawn = ''
      tick(0)
    }

    const loop = (t) => {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000))
      last = t
      if (page.getBoundingClientRect().bottom > 0) tick(dt)
    }

    /* Every sculpture is made and handed to the graphics card one by one right
       after the page opens, so none of that work lands in the middle of a scroll. */
    const prepare = async () => {
      for (const shape of ['dust', ...stops().map((b) => b.dataset.field)]) {
        const entry = await grains(shape, count).ready
        if (!live) return
        field.warm(entry)
        await new Promise((r) => setTimeout(r, 60))
      }
    }
    prepare()

    const ro = new ResizeObserver(measure)
    ro.observe(page)
    window.addEventListener('resize', measure)
    frame = requestAnimationFrame(loop)
    return () => {
      live = false
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      ro.disconnect()
      field.end()
    }
  }, [still, paused])

  return (
    <>
      <canvas ref={canvas} className="hm-stage" aria-hidden="true" />
      <PauseMotion />
    </>
  )
}
