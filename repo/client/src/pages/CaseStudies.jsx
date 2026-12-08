import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { Label } from '../components/site/Layout';
import { Section } from '../components/site/Section';
import { Button } from '../components/site/Button';
import { CtaBand } from '../components/site/Shell';
import { Perimeter } from '../components/site/Perimeter';
import { sectors, anchorDeployment, caseSlug } from '../data/caseStudies';
import { industryList } from '../data/industryProfiles';

/* ─── Industries & case studies (/case-studies) ─────────────
   The index. Each industry has its own page (/industry/:id) carrying the
   full case write-ups, so this page no longer repeats them: it lists every
   industry with its cases, linking to the industry page and to each case's
   own page. Sectors without an industry page (Specialist agents) are listed
   too, so no case is left unreachable. The URL stays /case-studies: it is
   indexed and linked from the home page, footer, menu and every case page.
   Copy is the page's original copy. ─────────────────────── */

const num = (i) => String(i + 1).padStart(2, '0');
const hasPage = new Set(industryList.map((s) => s.id));

const CaseStudies = () => (
  <>
    <SEO
      title="Industries & Case Studies | Private AI in Production | Arinox AI"
      description="Deployed inside the perimeter. Private AI case studies across BFSI, Healthcare, Manufacturing, Defence, Government, FMCG, and Retail, verified where published."
      canonical="https://www.arinox.ai/case-studies"
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Industries & case studies',
        url: 'https://www.arinox.ai/case-studies',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: industryList.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: s.label,
            url: `https://www.arinox.ai/industry/${s.id}`,
          })),
        },
      }}
    />

    {/* Hero — dark, type as the graphic */}
    <section className="relative overflow-hidden bg-void px-7 pb-14 pt-12 text-white md:pb-20 md:pt-16">
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[0.22em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[clamp(110px,19vw,300px)] leading-none tracking-[-0.05em] text-white/[0.045]"
      >
        Industries
      </span>
      <div className="relative mx-auto max-w-6xl">
        <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-ember">
          <span className="h-px w-8 bg-ember/60" aria-hidden />
          Industries &amp; case studies
        </p>
        <h1 className="mt-5 max-w-[15ch] font-display text-[46px] leading-[1.02] tracking-[-0.03em] text-phos md:text-[76px]">
          Deployed inside the <span className="text-ember">perimeter.</span>
        </h1>
        <p className="mt-7 max-w-[58ch] text-[18px] leading-relaxed text-ghost">
          Every solution runs on your hardware, under your governance, with your data never
          leaving your premises. Pick an industry to see what we&apos;ve built, shipped, and operated.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button to="/contact" variant="ember">Book a call</Button>
          <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ghost">
            Zero egress · audit-ready from day one
          </span>
        </div>
      </div>
    </section>

    {/* The index — one tile per industry, every case linked */}
    <section id="industries" className="px-7 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s, i) => {
            const page = hasPage.has(s.id) ? `/industry/${s.id}` : null;
            return (
              <li key={s.id} className="flex flex-col bg-paper p-6 md:p-7">
                <span className="num font-display text-[40px] leading-none tracking-[-0.03em] text-ember">{num(i)}</span>
                <h2 className="mt-5 font-display text-[26px] leading-tight tracking-[-0.015em]">
                  {page ? (
                    <Link to={page} className="transition-colors hover:text-ember-deep">{s.label}</Link>
                  ) : (
                    s.label
                  )}
                </h2>
                <p className="mt-1.5 font-mono text-[11px] uppercase leading-snug tracking-[0.08em] text-ember-deep">{s.regHook}</p>

                <ul className="mt-5 flex-1 border-t border-line">
                  {s.useCases.map((c) => (
                    <li key={c.title}>
                      <Link
                        to={`/case-studies/${caseSlug(c.title)}`}
                        className="group flex items-start justify-between gap-3 border-b border-line py-2.5 text-[14.5px] leading-snug text-ink-soft transition-colors hover:text-ink"
                      >
                        {c.title}
                        <ArrowRight size={14} strokeWidth={2} className="mt-0.5 shrink-0 text-ink-faint transition-colors group-hover:text-ember" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>

                {page && (
                  <Link
                    to={page}
                    className="mt-5 inline-flex items-center gap-2 font-sans text-[14px] font-semibold text-ember-deep transition-colors hover:text-ink"
                  >
                    Open {s.label}
                    <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
                  </Link>
                )}
              </li>
            );
          })}

          {/* Spare cell: an invitation, not a hole */}
          {sectors.length % 3 !== 0 && (
            <li className={`bg-void ${sectors.length % 2 === 1 ? 'md:col-span-1' : 'md:col-span-2 lg:col-span-1'}`}>
              <Link to="/contact" className="group flex h-full flex-col p-6 md:p-7">
                <Perimeter tone="light" className="flex h-full min-h-[220px] flex-col justify-between p-5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember">Not listed here?</span>
                  <span className="mt-6 font-display text-[26px] leading-tight tracking-[-0.015em] text-phos">
                    Start with a problem.
                  </span>
                  <span className="mt-4 inline-flex items-center gap-2 font-sans text-[14px] font-semibold text-phos transition-colors group-hover:text-ember">
                    Book a call
                    <ArrowRight size={15} strokeWidth={2.2} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Perimeter>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </section>

    {/* The anchor deployment (unchanged content) */}
    <Section dark id="anchor" border={false}>
      <Label dark>{anchorDeployment.label}</Label>
      <h2 className="mt-5 max-w-2xl font-display text-[30px] leading-tight tracking-[-0.01em] text-phos md:text-[42px]">
        {anchorDeployment.headline}
      </h2>
      <p className="mt-4 font-mono text-[12.5px] uppercase tracking-[0.08em] text-ember">{anchorDeployment.client}</p>
      <div className="mt-7 grid gap-7 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
        <div className="space-y-3">
          {anchorDeployment.body.map((p) => (
            <p key={p.slice(0, 24)} className="max-w-2xl text-[16px] leading-relaxed text-ghost">{p}</p>
          ))}
        </div>
        <div className="border-t border-white/15">
          <div className="border-b border-white/10 py-4">
            <p className="eyebrow text-ember">{anchorDeployment.metricSlot.label}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ghost">{anchorDeployment.metricSlot.note}</p>
          </div>
          <ul className="mt-4 space-y-2">
            {anchorDeployment.capabilities.map((c) => (
              <li key={c} className="flex gap-3 text-[14px] leading-relaxed text-ghost">
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ember" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>

    <CtaBand
      title="Start with a problem."
      offer={
        <>
          A focused call where we map your sector&apos;s regulatory constraints to a concrete
          deployment. <b className="font-medium text-white">Zero jargon, zero commitment.</b>
        </>
      }
    />
  </>
);

export default CaseStudies;
