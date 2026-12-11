import { Link, useLocation } from 'react-router-dom'
import { Button, ArrowLink } from './Button'
import { HalftoneBackground } from './HalftoneBackground'
import { LinkedinIcon, YoutubeIcon } from './Icons'
import { company } from '../../data/site'
import { industryList } from '../../data/industryProfiles'
import { openSettings } from '../../lib/consent'
import { lastModifiedFor, formatDate } from '../../data/pageDates'

/* quiet: the light closing used on People and Careers only (user-approved
   2026-11-27). Paper, a strong top rule, headline left, the action as an
   arrow text link: no halftone, no radial, no ember button. */
export function CtaBand({ title, offer, primary = { label: 'Get your AI roadmap', to: '/get-started' }, secondary, facts, quiet = false }) {
  if (quiet) {
    return (
      <section className="bg-paper pb-20 md:pb-28">
        <div className="mx-auto max-w-6xl px-7">
          <div className="grid gap-8 border-t border-ink/80 pt-10 md:grid-cols-12 md:items-end md:gap-10 md:pt-14">
            <h2 className="font-display text-[34px] leading-[1.08] tracking-[-0.01em] text-ink md:col-span-7 md:text-[54px]">{title}</h2>
            <div className="md:col-span-5">
              {offer && <p className="max-w-sm text-[15.5px] leading-relaxed text-ink-soft">{offer}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-x-8">
                <ArrowLink to={primary.to}>{primary.label}</ArrowLink>
                {secondary && <ArrowLink to={secondary.to} className="text-ink-soft">{secondary.label}</ArrowLink>}
              </div>
              {facts && facts.length > 0 && (
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">{facts.join(' · ')}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section className="relative overflow-hidden bg-void py-28 text-white md:py-36">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <HalftoneBackground dotSize={5} spacing={26} dotColor="#ff6301" baseColor="transparent" opacity={0.35} gradient={{ type: 'radial', from: 'center' }} />
      </div>
      <div className="relative mx-auto max-w-3xl px-7 text-center">
        <h2 className="font-display text-[34px] leading-[1.08] tracking-[-0.01em] text-phos md:text-[54px]">{title}</h2>
        <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-ghost">{offer}</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <Button to={primary.to} variant="ember">
            {primary.label}
          </Button>
          {secondary && (
            <Link
              to={secondary.to}
              className="border-b border-white/30 pb-1 font-mono text-[12px] uppercase tracking-[0.08em] text-phos transition-colors hover:border-white"
            >
              {secondary.label}
            </Link>
          )}
        </div>
        {facts && facts.length > 0 && (
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-ghost">{facts.join(' · ')}</p>
        )}
      </div>
    </section>
  )
}

export function Footer() {
  const { pathname } = useLocation()
  const modified = lastModifiedFor(pathname)
  return (
    <footer className="relative overflow-hidden border-t border-line bg-paper">
      <img
        src="/images/brand/arinox-a-orange-sm.webp"
        alt="Arinox logo mark"
        width="320"
        height="316"
        loading="lazy"
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -right-6 h-[clamp(220px,34vw,420px)] w-auto select-none opacity-[0.08]"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-7 pb-12 pt-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.5fr_repeat(5,1fr)]">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <img src="/images/brand/logo-black.webp" alt="Arinox" loading="lazy" className="mb-4 h-[22px] w-auto" />
            <p className="max-w-[240px] text-sm text-ink-soft">
              Enterprise AI that runs the work, not the deck.
            </p>
            <p className="mt-3 font-mono text-[11.5px] text-ink-faint">Sovereign. Scalable. Yours.</p>
            <img
              src={company.inception.src}
              alt={company.inception.alt}
              width={company.inception.w}
              height={company.inception.h}
              loading="lazy"
              decoding="async"
              className="mt-6 h-[73px] w-auto"
            />
          </div>
          <FooterCol title="Products">
            <FooterLink to="/commandcore">CommandCore™</FooterLink>
            <FooterLink to="/industries/marketing">Marketing OS</FooterLink>
            <FooterLink to="/industries/fashion-lifestyle">Fashion &amp; Lifestyle OS</FooterLink>
            <FooterLink to="/industries/industrial">Manufacturing OS</FooterLink>
            <FooterLink to="/industries/construction">Construction OS</FooterLink>
            <FooterLink to="/industries/secure">Secure OS</FooterLink>
            <FooterLink to="/industries/digital-twin">Digital Twin++</FooterLink>
            <FooterLink to="/industries">All products</FooterLink>
          </FooterCol>
          <FooterCol title="Industries">
            {industryList.map((s) => (
              <FooterLink key={s.id} to={`/industry/${s.id}`}>{s.label}</FooterLink>
            ))}
            <FooterLink to="/case-studies">All case studies</FooterLink>
          </FooterCol>
          <FooterCol title="Company">
            <FooterLink to="/people">People</FooterLink>
            <FooterLink to="/partners">Partners</FooterLink>
            <FooterLink to="/careers">Careers</FooterLink>
            <FooterLink to="/blog">Blog</FooterLink>
            <FooterLink to="/pricing">Pricing overview</FooterLink>
          </FooterCol>
          <FooterCol title="Get in touch">
            <FooterLink to="/contact">Book a call</FooterLink>
            <FooterLink to="/get-started">Get your AI roadmap</FooterLink>
          </FooterCol>
          <FooterCol title="Follow us">
            <FooterExternal href={company.linkedin} icon={<LinkedinIcon size={15} className="text-ember-deep" />}>LinkedIn</FooterExternal>
            <FooterExternal href={company.youtube} icon={<YoutubeIcon size={16} className="text-ember-deep" />}>YouTube</FooterExternal>
          </FooterCol>
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-2.5 border-t border-line pt-6 font-mono text-[11.5px] text-ink-faint">
          <span>© 2026 Adisen Tech Private Limited · Bengaluru · All rights reserved.</span>
          <span className="flex gap-5">
            <Link to="/privacy" className="transition-colors hover:text-ink">Privacy</Link>
            <Link to="/terms" className="transition-colors hover:text-ink">Terms</Link>
            <Link to="/cookies" className="transition-colors hover:text-ink">Cookies</Link>
            <button type="button" onClick={openSettings} className="transition-colors hover:text-ink">
              Cookie settings
            </button>
          </span>
          {modified && (
            <span className="sr-only">
              Page last updated <time dateTime={modified}>{formatDate(modified)}</time>.
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}

function FooterLink({ children, to }) {
  return (
    <Link to={to} className="block py-1 text-sm text-ink-soft transition-colors hover:text-ink">
      {children}
    </Link>
  )
}

function FooterCol({ title, children }) {
  return (
    <div>
      <h5 className="mb-3.5 text-sm font-medium text-ink-faint">{title}</h5>
      {children}
    </div>
  )
}

function FooterExternal({ href, icon, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 py-1 text-sm text-ink-soft transition-colors hover:text-ink"
    >
      {icon}
      {children}
    </a>
  )
}
