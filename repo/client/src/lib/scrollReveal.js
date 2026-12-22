/* Site-wide scroll reveal: blocks below the fold fade and rise into place
 * as they scroll into view.
 *
 * SEO / GEO rules this keeps:
 * - Nothing is hidden in the prerendered HTML. Blocks are only marked
 *   (data-rv="wait") in the browser, after the page has hydrated, and only
 *   when they sit below the fold at that moment. Crawlers and answer engines
 *   that read the HTML, and visitors without JS, get every word as before.
 * - Only opacity and transform animate, so there is no layout shift (CLS),
 *   and the hero is never touched, so LCP is not delayed.
 * - prefers-reduced-motion turns it off entirely; print shows everything.
 *
 * Opt a block out with data-no-reveal. Framer-motion blocks (which carry an
 * inline opacity) and decorative layers are skipped automatically.
 */

const SKIP = '[data-no-reveal], [aria-hidden="true"], [style*="opacity"], form, details, iframe, video, canvas, script, style'

export function startScrollReveal(root) {
  if (typeof window === 'undefined' || !root || !('IntersectionObserver' in window)) return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.setAttribute('data-rv', 'in')
        io.unobserve(e.target)
      }
    },
    // The tall top margin counts everything already scrolled past, so a fast
    // flick or a jump link never leaves a blank behind.
    { rootMargin: '100000px 0px 2% 0px', threshold: 0 },
  )

  const seen = new WeakSet()

  const tag = (el, i) => {
    if (seen.has(el)) return
    seen.add(el)
    if (el.matches(SKIP) || el.closest('[data-no-reveal]')) return
    const cs = getComputedStyle(el)
    if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display === 'none') return
    const r = el.getBoundingClientRect()
    if (r.height === 0 || r.top < window.innerHeight * 0.94) return // on screen already: leave it be
    el.setAttribute('data-rv', 'wait')
    if (i > 0) el.setAttribute('data-rv-i', String(Math.min(i, 5)))
    io.observe(el)
  }

  const scan = () => {
    root.querySelectorAll('section').forEach((sec) => {
      if (sec.parentElement?.closest('section')) return // nested: the outer one handles it
      let box = sec
      while (box.children.length === 1 && box.firstElementChild.tagName === 'DIV') box = box.firstElementChild
      Array.from(box.children).forEach((child) => {
        const cs = getComputedStyle(child)
        const kids = child.children.length
        /* A grid of cards reveals card by card, left to right. */
        if (cs.display === 'grid' && kids > 1 && kids <= 12 && !child.matches(SKIP)) {
          seen.add(child)
          Array.from(child.children).forEach((k, i) => tag(k, i))
        } else {
          tag(child, 0)
        }
      })
    })
  }

  /* Lazy blocks (images, tabs, suspense) can arrive after the first pass. */
  let timer = 0
  const mo = new MutationObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(scan, 120)
  })

  const first = requestAnimationFrame(() => {
    scan()
    mo.observe(root, { childList: true, subtree: true })
  })

  return () => {
    cancelAnimationFrame(first)
    clearTimeout(timer)
    mo.disconnect()
    io.disconnect()
  }
}
