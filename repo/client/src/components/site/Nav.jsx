import { Img } from '../ui/Img'
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { Button } from './Button'
import { nav } from '../../data/site'
import { industryMenu as industryList } from '../../data/industryMenu'
import { industryScene } from '../../data/industryScenes'

/* Wide hover panel, shared by Products, Industries and Company. The links are always
   in the HTML (crawlable); open/closed is explicit state, so the panel
   closes on mouse leave, on any click, on route change and on Escape —
   a clicked link keeping focus can no longer hold it open. Keyboard: the
   arrow button beside the link opens it, so tabbing along the header does not
   run through every submenu; it closes when focus leaves. It fades and
   drops in; hidden, it is `invisible` (not focusable, still in the HTML).
   The wrapper is as tall as the header (no hover gap) and is not
   `relative`, so the panel anchors to the sticky header's full width. */
const scene = (name) => `/images/scenes/${name}.webp`
/* The picture beside the list, by link */
const PICTURE = {
  '/commandcore': '/images/commandcore/commandcore-xl2-800.webp',
  '/industries/marketing': scene('marketing'),
  '/industries/fashion-lifestyle': scene('fashion'),
  '/industries/industrial': scene('industrial'),
  '/industries/construction': scene('construction'),
  '/industries/secure': scene('secure'),
  '/industries/digital-twin': scene('twin'),
  '/people': scene('team'),
  '/partners': scene('fit'),
  '/careers': scene('door'),
}

/* What a wide panel lists: Products and Company from the nav data, Industries from the case data */
const megaEntries = (item) =>
  item.group
    ? item.group.map((c) => ({ to: c.to, label: c.label, note: c.note, picture: PICTURE[c.to] }))
    : industryList.map((s) => ({ to: `/industry/${s.id}`, label: s.label, note: s.line, picture: scene(industryScene[s.id]) }))

function NavMega({ item }) {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false) // pictures load the first time the menu opens
  const [shown, setShown] = useState(0)
  const wrap = useRef(null)
  const arrow = useRef(null)
  const { pathname } = useLocation()
  const entries = megaEntries(item)
  const active =
    pathname === item.to ||
    entries.some((e) => pathname === e.to) ||
    (!item.group && pathname.startsWith('/industry/'))

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return undefined
    setUsed(true)
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      if (wrap.current?.contains(document.activeElement)) arrow.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  /* A click anywhere in the menu closes it and drops focus, so neither the
     pointer still being there nor the focused link re-opens it. */
  const choose = () => {
    setOpen(false)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  return (
    <div
      ref={wrap}
      className="flex h-[68px] items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget)) setOpen(false) }}
    >
      <NavLink
        to={item.to}
        className={`whitespace-nowrap pb-1 transition-colors duration-150 ${active ? 'text-ink shadow-[inset_0_-2px_0_var(--color-ember)]' : 'text-ink-soft hover:text-ink'}`}
        onClick={choose}
      >
        {item.label}
      </NavLink>
      {/* A mouse has already opened the panel by hovering, so only the keyboard closes it here (detail 0) */}
      <button
        ref={arrow}
        type="button"
        className="nav-arrow"
        aria-label={`${item.label} menu`}
        aria-expanded={open}
        onClick={(e) => setOpen(e.detail === 0 ? !open : true)}
      >
        <ChevronDown size={12} strokeWidth={2.2} className={`transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      <div className="pop-shell nav-panel" data-open={open}>
        <div className="pop">
          <div className="nav-panel__in">
            <ul>
              {entries.map((e, i) => (
                <li key={e.to}>
                  <Link
                    to={e.to}
                    onClick={choose}
                    onMouseEnter={() => setShown(i)}
                    onFocus={() => setShown(i)}
                    style={{ '--i': i }}
                    className="pop-item"
                    data-shown={shown === i || undefined}
                  >
                    <span>{e.label}</span>
                    {e.note && <small>{e.note}</small>}
                  </Link>
                </li>
              ))}
              {/* Optional "see all" link (item.allLabel); Company has none: its link is People */}
              {item.allLabel && (
                <li>
                  <Link to={item.to} onClick={choose} style={{ '--i': entries.length }} className="pop-item nav-panel__all">
                    {item.allLabel}
                  </Link>
                </li>
              )}
            </ul>
            <div className="nav-panel__pictures" aria-hidden>
              {used && entries.map((e, i) => (
                <Img key={e.to} src={e.picture} alt="" data-shown={shown === i || undefined} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function navCls({ isActive }) {
  return `whitespace-nowrap text-[0.78125rem] transition-colors duration-150 pb-1 ${
    isActive ? 'text-ink shadow-[inset_0_-2px_0_var(--color-ember)]' : 'text-ink-soft hover:text-ink'
  }`
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const groups = nav.filter((item) => item.mega)
  const singles = nav.filter((item) => !item.mega)
  const close = () => setOpen(false)
  const rowCls = ({ isActive }) => `pop-item nav-sheet__link${isActive ? ' is-here' : ''}`

  return (
    <header className="sticky top-0 z-50 border-b">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-7">
        <Link to="/" aria-label="Arinox home" className="shrink-0">
          <Img src="/images/brand/logo-orange.avif" alt="Arinox" className="h-[26px] w-auto" />
        </Link>

        <nav className="chip hidden items-center gap-3 lg:flex xl:gap-7" aria-label="Main">
          {nav.map((item) => (
            <span key={item.label} className="flex items-center">
              {item.mega ? (
                <NavMega item={item} />
              ) : (
                <NavLink to={item.to} className={navCls} end={item.to === '/'}>
                  {item.label}
                </NavLink>
              )}
            </span>
          ))}
        </nav>

        {/* One button, always visible, no animation. */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Button to="/get-started" variant="dark" size="sm" className="whitespace-nowrap">Get your AI roadmap</Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Button to="/get-started" variant="dark" size="sm" className="hidden whitespace-nowrap md:inline-flex">Get your AI roadmap</Button>
        <button
          className="-mr-2 flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`h-px w-6 bg-phos transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`h-px w-6 bg-phos transition-opacity duration-200 ${open ? 'opacity-0' : ''}`} />
          <span className={`h-px w-6 bg-phos transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>
        </div>
      </div>

      {/* Mobile menu: the backdrop fades, the sheet drops in. Closed, both are
          invisible (not focusable) but the links stay in the HTML. */}
          <button
            className={`fixed inset-0 top-[68px] z-40 cursor-default bg-void/70 transition-[opacity,visibility] duration-300 lg:hidden ${
              open ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0'
            }`}
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          />
          <div className="pop-shell pop nav-sheet lg:hidden" data-open={open}>
            <nav aria-label="Mobile">
              {groups.map((item, g) => (
                <div key={item.label} className="nav-sheet__group">
                  <NavLink to={item.to} end onClick={close} style={{ '--i': g * 3 }} className="pop-item nav-sheet__head">{item.label}</NavLink>
                  <div>
                    {megaEntries(item).map((e, i) => (
                      <NavLink key={e.to} to={e.to} onClick={close} style={{ '--i': g * 3 + i }} className={rowCls}>{e.label}</NavLink>
                    ))}
                    {item.allLabel && (
                      <Link to={item.to} onClick={close} style={{ '--i': g * 3 + 7 }} className="pop-item nav-sheet__link nav-sheet__link--all">{item.allLabel}</Link>
                    )}
                  </div>
                </div>
              ))}
              <div className="nav-sheet__singles">
                {singles.map((item) => (
                  <NavLink key={item.to} to={item.to} onClick={close} style={{ '--i': 10 }} className={rowCls}>{item.label}</NavLink>
                ))}
              </div>
            </nav>
            <Button to="/get-started" variant="ember" className="mt-7 w-full" onClick={close}>
              Get your AI roadmap
            </Button>
          </div>
    </header>
  )
}
