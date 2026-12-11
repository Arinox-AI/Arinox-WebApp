import { Img } from '../ui/Img'
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, ArrowRight, Landmark, HeartPulse, Factory, ShieldCheck, Building2, ShoppingBasket, Store, Cpu, Megaphone, Shirt, HardHat, Shield, Layers3, Users, Handshake, Briefcase } from 'lucide-react'
import { Button } from './Button'
import { nav } from '../../data/site'
import { industryMenu as industryList } from '../../data/industryMenu'

/* Minimal dropdown: opens on hover and on keyboard focus, closes on leave,
   blur or Escape. The panel sits inside the header so there is no hover gap. */
function NavDropdown({ item }) {
  const [open, setOpen] = useState(false)
  const timeout = useRef(null)
  const { pathname } = useLocation()
  const active = pathname === item.to || item.group.some((c) => c.to === pathname)

  const openNow = () => {
    clearTimeout(timeout.current)
    setOpen(true)
  }
  const closeSoon = () => {
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setOpen(false), 320)
  }

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(timeout.current)
    }
  }, [])

  return (
    <div className="relative flex items-center" onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <NavLink
        to={item.to}
        end={item.to === '/'}
        className={`flex items-center gap-1 whitespace-nowrap pb-1 transition-colors duration-150 ${active ? 'text-ink shadow-[inset_0_-2px_0_var(--color-ember)]' : 'text-ink-soft hover:text-ink'}`}
        aria-haspopup="true"
        aria-expanded={open}
        onFocus={openNow}
        onBlur={closeSoon}
      >
        {item.label}
        <ChevronDown size={12} strokeWidth={2.2} className={`transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? 'rotate-180' : ''}`} />
      </NavLink>

      {/* Always in the HTML (crawlable); open/closed only fades and lifts it. */}
      <div className="pop-shell absolute left-1/2 top-full z-50 w-[290px] -translate-x-1/2 pt-3" data-open={open}>
          <div className="pop rounded-card border border-line bg-white/95 p-2 shadow-[0_24px_50px_-24px_rgba(11,11,13,0.28)] backdrop-blur-xl backdrop-saturate-150">
            {item.group.map((c, i) => (
              <Link
                key={c.to}
                style={{ '--i': i }}
                to={c.to}
                onClick={() => setOpen(false)}
                className="pop-item block rounded-btn px-3.5 py-2.5 hover:bg-paper-2"
              >
                <span className="block font-display text-[16.5px] leading-tight tracking-[-0.01em] text-ink">{c.label}</span>
                <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">{c.note}</span>
              </Link>
            ))}
            {/* Opt-in footer link (item.allLabel), so the hub page is one click away */}
            {item.allLabel && (
              <Link
                to={item.to}
                onClick={() => setOpen(false)}
                style={{ '--i': item.group.length }}
                className="pop-item mt-1 flex items-center justify-between border-t border-line px-3.5 pb-1.5 pt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-deep transition-colors hover:text-ink"
              >
                {item.allLabel}
                <span aria-hidden>&rarr;</span>
              </Link>
            )}
          </div>
      </div>
    </div>
  )
}

/* Wide hover panel, shared by Products, Industries and Company. The links are always
   in the HTML (crawlable); open/closed is explicit state, so the panel
   closes on mouse leave, on any click, on route change and on Escape —
   a clicked link keeping focus can no longer hold it open. Keyboard: it
   opens when focus enters and closes when focus leaves. It fades and
   drops in; hidden, it is `invisible` (not focusable, still in the HTML).
   The wrapper is as tall as the header (no hover gap) and is not
   `relative`, so the panel anchors to the sticky header's full width. */
const ICONS = {
  Landmark, HeartPulse, Factory, ShieldCheck, Building2, ShoppingBasket, Store,
  Cpu, Megaphone, Shirt, HardHat, Shield, Layers3, Users, Handshake, Briefcase,
}
const ICON_BY_PATH = {
  '/commandcore': 'Cpu',
  '/industries/marketing': 'Megaphone',
  '/industries/fashion-lifestyle': 'Shirt',
  '/industries/industrial': 'Factory',
  '/industries/construction': 'HardHat',
  '/industries/secure': 'Shield',
  '/industries/digital-twin': 'Layers3',
  '/people': 'Users',
  '/partners': 'Handshake',
  '/careers': 'Briefcase',
}

/* What a wide panel lists: Products and Company from the nav data, Industries from the case data */
const megaEntries = (item) =>
  item.group
    ? item.group.map((c) => ({ to: c.to, label: c.label, note: c.note, icon: ICON_BY_PATH[c.to] }))
    : industryList.map((s) => ({ to: `/industry/${s.id}`, label: s.label, note: s.line, icon: s.icon }))

function NavMega({ item }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const { pathname } = useLocation()
  const entries = megaEntries(item)
  const active =
    pathname === item.to ||
    entries.some((e) => pathname === e.to) ||
    (!item.group && pathname.startsWith('/industry/'))

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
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
      onFocus={(e) => { let kb = true; try { kb = e.target.matches(':focus-visible') } catch { /* older engines */ } if (kb) setOpen(true) }}
      onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget)) setOpen(false) }}
    >
      <NavLink
        to={item.to}
        className={`flex items-center gap-1 whitespace-nowrap pb-1 transition-colors duration-150 ${active ? 'text-ink shadow-[inset_0_-2px_0_var(--color-ember)]' : 'text-ink-soft hover:text-ink'}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={choose}
      >
        {item.label}
        <ChevronDown size={12} strokeWidth={2.2} className={`transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? 'rotate-180' : ''}`} aria-hidden />
      </NavLink>

      <div className="pop-shell absolute inset-x-0 top-full z-50 font-sans normal-case tracking-normal" data-open={open}>
        <div className="mx-auto max-w-6xl px-7">
          <div className="pop rounded-b-card border border-t-0 border-line bg-white/95 p-5 shadow-[0_24px_40px_-24px_rgba(11,11,13,0.3)] backdrop-blur-xl backdrop-saturate-150">
            <div className={`grid gap-1 ${entries.length + (item.allLabel ? 1 : 0) === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-4'}`}>
              {entries.map((e, i) => {
                const Icon = ICONS[e.icon] || Building2
                return (
                  <Link
                    key={e.to}
                    style={{ '--i': i }}
                    to={e.to}
                    onClick={choose}
                    className="pop-item block rounded-btn p-3.5 hover:bg-paper-2 focus-visible:bg-paper-2"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={17} strokeWidth={1.9} className="shrink-0 text-ember-deep" aria-hidden />
                      <span className="font-display text-[18px] leading-tight tracking-[-0.01em] text-ink">{e.label}</span>
                    </span>
                    {e.note && <span className="mt-1.5 block text-[13px] leading-snug text-ink-soft">{e.note}</span>}
                  </Link>
                )
              })}
              {/* Optional "see all" tile (item.allLabel); Company has none: its link is People */}
              {item.allLabel && (
                <Link
                  to={item.to}
                  onClick={choose}
                  style={{ '--i': entries.length }}
                  className="pop-item flex items-center justify-between rounded-btn border border-dashed border-line p-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-deep hover:bg-paper-2"
                >
                  {item.allLabel}
                  <ArrowRight size={13} strokeWidth={2.2} aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function navCls({ isActive }) {
  return `whitespace-nowrap text-[12.5px] transition-colors duration-150 pb-1 ${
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

  const mobile = nav.flatMap((item) =>
    item.mega && !item.group
      ? [{ label: item.label, to: item.to, heading: true }, ...industryList.map((s) => ({ to: `/industry/${s.id}`, label: s.label })), ...(item.allLabel ? [{ label: item.allLabel, to: item.to }] : [])]
      : item.group
        ? [{ label: item.label, to: item.to, heading: true }, ...item.group, ...(item.allLabel ? [{ label: item.allLabel, to: item.to }] : [])]
        : [item]
  )

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-[10px]">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-7">
        <Link to="/" aria-label="Arinox home" className="shrink-0">
          <Img src="/images/brand/logo-orange.avif" alt="Arinox" className="h-[26px] w-auto" />
        </Link>

        <nav className="chip hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Main">
          {nav.map((item) => (
            <span key={item.label} className="flex items-center">
              {item.mega ? (
                <NavMega item={item} />
              ) : item.group ? (
                <NavDropdown item={item} />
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
          <span className={`h-px w-6 bg-ink transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? 'translate-y-[7px] rotate-45' : ''}`} />
          <span className={`h-px w-6 bg-ink transition-opacity duration-200 ${open ? 'opacity-0' : ''}`} />
          <span className={`h-px w-6 bg-ink transition-transform duration-500 [transition-timing-function:var(--spring)] ${open ? '-translate-y-[7px] -rotate-45' : ''}`} />
        </button>
        </div>
      </div>

      {/* Mobile menu: the backdrop fades, the sheet drops in. Closed, both are
          invisible (not focusable) but the links stay in the HTML. */}
          <button
            className={`fixed inset-0 top-[68px] z-40 cursor-default bg-ink/40 backdrop-blur-[2px] transition-[opacity,visibility] duration-300 lg:hidden ${
              open ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0'
            }`}
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          />
          <div
            className="pop-shell pop fixed inset-x-0 top-[68px] z-50 max-h-[calc(100vh-68px)] overflow-y-auto border-b border-line bg-paper p-7 pb-10 shadow-[0_30px_60px_-30px_rgba(11,11,13,0.45)] lg:hidden"
            data-open={open}
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {mobile.map((l, i) => l.sub ? (
                <p key={`s-${l.label}`} className="pb-1 pt-5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-faint">{l.label}</p>
              ) : (
                <NavLink
                  style={{ '--i': i }}
                  key={`${l.heading ? 'h' : 'l'}-${l.to}-${l.label}`}
                  to={l.to}
                  end={l.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => {
                    if (l.heading) {
                      return `pop-item pt-7 pb-2 font-mono text-[11px] uppercase tracking-[0.16em] ${isActive ? 'text-ember-deep' : 'text-ink-faint'}`
                    }
                    return `pop-item border-b border-line py-3.5 font-display text-2xl tracking-[-0.01em] ${
                      isActive ? 'text-ember' : 'text-ink'
                    }`
                  }}
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-7 flex flex-col gap-3">
              <Button to="/get-started" variant="ember" className="w-full" onClick={() => setOpen(false)}>
                Get your AI roadmap
              </Button>
            </div>
          </div>
    </header>
  )
}
