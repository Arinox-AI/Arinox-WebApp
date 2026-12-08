import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowDown, ChevronDown } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { Button } from '../components/site/Button';
import { Perimeter } from '../components/site/Perimeter';
import { industryList, getIndustry, caseSlug } from '../data/industryProfiles';
import { metricBasis } from '../data/caseStudies';

/* ─── Industry page (/industry/:id) ─────────────────────────
   Design idea: "inside the perimeter". Arinox sells AI that stays inside
   the client's walls, so the page's one motif is the perimeter bracket:
   thin corner marks that frame what matters (the figures, each case's
   facts). Around it:
   - a dark hero with the industry name set huge and faint behind the
     headline (type as the graphic; no images)
   - deployments as a numbered grid
   - each case told as before → after: the challenge and the result as two
     contrasting panels, then what we built
   - a dark close
   All CSS: no images, no animation, no client JS beyond routing. The
   architecture folds with native <details>, so every word is in the HTML. */

const List = ({ items }) => (
  <ul className="space-y-1.5">
    {items.map((p) => (
      <li key={p} className="flex gap-2.5 text-[15px] leading-relaxed text-ink-soft">
        <span className="mt-[11px] h-px w-2.5 shrink-0 bg-ember" aria-hidden />
        {p}
      </li>
    ))}
  </ul>
);

const num = (i) => String(i + 1).padStart(2, '0');

const Story = ({ c, index }) => {
  const { metrics = [], architecture = [], capabilities = [] } = c;
  const slug = caseSlug(c.title);
  const notes = c.agentNote ? c.agentNote.split(' · ') : [];
  const hasDetail = architecture.length > 0 || capabilities.length > 0 || c.integrations;

  return (
    <article id={slug} className="scroll-mt-24 border-t border-ink/80 py-12 md:py-16">
      {/* Header: numeral, title, agent */}
      <header className="grid items-end gap-x-8 gap-y-3 md:grid-cols-[auto_1fr]">
        <span className="num font-display text-[72px] leading-[0.8] tracking-[-0.04em] text-ember md:text-[104px]">{num(index)}</span>
        <div className="pb-1">
          {c.agent && <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-ember-deep">{c.agent}</p>}
          <h3 className="mt-2 font-display text-[30px] leading-[1.06] tracking-[-0.02em] md:text-[42px]">{c.title}</h3>
        </div>
      </header>

      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {/* The challenge and the outcome, side by side (original labels) */}
          <div className="grid items-stretch gap-4 md:grid-cols-2">
            <div className="rounded-card border border-line bg-white p-6">
              <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-faint">The challenge</h4>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{c.problem}</p>
            </div>
            <div className="rounded-card bg-void p-6 text-white">
              <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-ember">Outcome</h4>
              <p className="mt-3 text-[16px] leading-relaxed text-phos">{c.outcome}</p>
            </div>
          </div>

          {c.how && (
            <div className="mt-8 grid gap-x-8 gap-y-2 md:grid-cols-[140px_1fr]">
              <h4 className="font-sans text-[15px] font-semibold text-ink">How it works</h4>
              <p className="max-w-[68ch] text-[16.5px] leading-relaxed text-ink">{c.how}</p>
            </div>
          )}

          {hasDetail && (
            <details className="group mt-8 border-y border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-sans text-[15px] font-semibold text-ink transition-colors hover:text-ember-deep [&::-webkit-details-marker]:hidden">
                {[architecture.length && 'Capability architecture', capabilities.length && 'Capabilities', c.integrations && 'Deployment'].filter(Boolean).join(' · ')}
                <ChevronDown size={18} strokeWidth={2} className="shrink-0 text-ember transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="space-y-7 pb-7 pt-2">
                {architecture.length > 0 && (
                  <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                    <h5 className="font-mono text-[11px] uppercase tracking-[0.12em] text-ember-deep sm:col-span-2">Capability architecture</h5>
                    {architecture.map((a) => (
                      <div key={a.title}>
                        <h5 className="font-sans text-[15px] font-semibold text-ink">{a.title}</h5>
                        <div className="mt-2"><List items={a.points} /></div>
                      </div>
                    ))}
                  </div>
                )}
                {capabilities.length > 0 && (
                  <div>
                    <h5 className="font-sans text-[15px] font-semibold text-ink">Capabilities</h5>
                    <div className="mt-2"><List items={capabilities} /></div>
                  </div>
                )}
                {c.integrations && (
                  <div>
                    <h5 className="font-sans text-[15px] font-semibold text-ink">Deployment</h5>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{c.integrations}</p>
                  </div>
                )}
              </div>
            </details>
          )}
        </div>

        {/* Facts, inside the perimeter */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Perimeter className="bg-white p-6">
            {notes.length > 0 && (
              <ul className="space-y-1.5">
                {notes.map((n) => (
                  <li key={n} className="flex gap-2.5 text-[14px] leading-snug text-ink-soft">
                    <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-ember" aria-hidden />
                    {n}
                  </li>
                ))}
              </ul>
            )}
            {metrics.length > 0 && (
              <dl className={`space-y-5 ${notes.length ? 'mt-6 border-t border-line pt-6' : ''}`}>
                {metrics.map((m) => {
                  const basis = metricBasis[m.basis];
                  const long = String(m.value).length > 7;
                  return (
                    <div key={m.label}>
                      <dd className={`num font-display leading-none tracking-[-0.02em] text-ink ${long ? 'text-[22px]' : 'text-[34px]'}`}>{m.value}</dd>
                      <dt className="mt-1.5 text-[14px] leading-snug text-ink-soft">{m.label}</dt>
                      {basis && (
                        <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint" title={basis.title}>{basis.tag}</p>
                      )}
                    </div>
                  );
                })}
              </dl>
            )}
            {c.proofNote && <p className="mt-5 text-[12.5px] leading-relaxed text-ink-faint">{c.proofNote}</p>}
            <Link
              to={`/case-studies/${slug}`}
              className="mt-6 flex items-center justify-between border-t border-line pt-4 font-sans text-[14px] font-semibold text-ember-deep transition-colors hover:text-ink"
            >
              Read the full case
              <ArrowRight size={15} strokeWidth={2.2} aria-hidden />
            </Link>
          </Perimeter>
        </aside>
      </div>
    </article>
  );
};

const IndustryDetail = () => {
  const { id } = useParams();
  const industry = getIndustry(id);

  if (!industry) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-7 text-center">
        <h1 className="font-display text-[30px] leading-tight tracking-[-0.01em] md:text-[36px]">Industry not found.</h1>
        <Link to="/case-studies" className="inline-flex items-center gap-2 py-3 text-[14px] font-medium text-ember-deep hover:text-ink">
          <ArrowLeft size={15} strokeWidth={2.2} />
          All industries
        </Link>
      </div>
    );
  }

  const { label, regHook, summary, useCases, highlights } = industry;
  const position = industryList.findIndex((s) => s.id === industry.id);
  const others = industryList.filter((s) => s.id !== industry.id);
  const constraints = regHook.split(' · ').map((s) => s.charAt(0).toUpperCase() + s.slice(1));
  const url = `https://www.arinox.ai/industry/${industry.id}`;

  return (
    <>
      <SEO
        title={`${label} | Private AI for ${label} | Arinox AI`}
        description={`${summary.split('. ')[0]}. Deployments, outcomes and architecture for ${label}.`}
        canonical={url}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Private AI for ${label}`,
          description: summary,
          url,
          isPartOf: { '@type': 'WebSite', name: 'Arinox AI', url: 'https://www.arinox.ai' },
          mainEntity: {
            '@type': 'ItemList',
            name: `${label} case studies`,
            itemListElement: useCases.map((c, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: c.title,
              url: `https://www.arinox.ai/case-studies/${caseSlug(c.title)}`,
            })),
          },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Industries', item: 'https://www.arinox.ai/case-studies' },
              { '@type': 'ListItem', position: 2, name: label, item: url },
            ],
          },
        }}
      />

      {/* Hero — dark; the industry name is the graphic */}
      <section className="relative overflow-hidden bg-void px-7 pt-10 text-white md:pt-14">
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-[0.22em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[clamp(110px,19vw,300px)] leading-none tracking-[-0.05em] text-white/[0.045]"
        >
          {label}
        </span>

        <div className="relative mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-sans text-[13.5px] text-ghost">
            <Link to="/case-studies" className="transition-colors hover:text-phos">Industries</Link>
            <span aria-hidden>/</span>
            <span className="text-phos">{label}</span>
          </nav>

          <div className="mt-10 grid gap-x-16 gap-y-12 pb-14 lg:grid-cols-[1fr_340px] lg:items-end md:pb-20">
            <div>
              <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.16em] text-ember">
                <span className="num">{num(position)} / {num(industryList.length - 1)}</span>
                <span className="h-px w-8 bg-ember/60" aria-hidden />
                {label}
              </p>
              <h1 className="mt-5 max-w-[15ch] font-display text-[46px] leading-[1.02] tracking-[-0.03em] text-phos md:text-[76px]">
                {industry.h1Lead} <span className="text-ember">{industry.h1Accent}</span>
              </h1>
              <p className="mt-7 max-w-[56ch] text-[18px] leading-relaxed text-ghost">{summary}</p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Button to="/contact" variant="ember">Book a call</Button>
                <a href="#built" className="inline-flex items-center gap-2 font-sans text-[15px] font-medium text-phos transition-colors hover:text-ember">
                  See what we have built
                  <ArrowDown size={15} strokeWidth={2.2} aria-hidden />
                </a>
              </div>
            </div>

            {highlights.length > 0 && (
              <Perimeter tone="light" className="bg-white/[0.03] px-7 py-6 backdrop-blur-[2px]">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ghost">Selected figures</p>
                <dl className="mt-5 space-y-6">
                  {highlights.map((m) => (
                    <div key={m.label}>
                      <dd className="num font-display text-[44px] leading-none tracking-[-0.025em] text-phos">{m.value}</dd>
                      <dt className="mt-2 text-[14px] leading-snug text-ghost">{m.label}</dt>
                      {m.tag && (
                        <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ghost/70" title={metricBasis[m.basis]?.title}>
                          {m.tag}
                        </p>
                      )}
                    </div>
                  ))}
                </dl>
              </Perimeter>
            )}
          </div>

          {/* Operating constraints strip */}
          <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 py-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ghost">Regulatory context</span>
            {constraints.map((t, i) => (
              <span key={t} className="flex items-center gap-6 font-sans text-[15px] text-phos">
                {i > 0 && <span className="h-3.5 w-px bg-white/20" aria-hidden />}
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Overview — numbered grid of deployments */}
      <section id="built" className="scroll-mt-20 px-7 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[18ch] font-display text-[34px] leading-[1.05] tracking-[-0.02em] md:text-[48px]">
              What we have built for {label}.
            </h2>
          </div>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            {useCases.map((c, i) => (
              <li key={c.title} className="bg-paper">
                <a href={`#${caseSlug(c.title)}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-white md:p-7">
                  <span className="flex items-start justify-between gap-4">
                    <span className="num font-display text-[40px] leading-none tracking-[-0.03em] text-ember">{num(i)}</span>
                    <ArrowDown size={18} strokeWidth={2} className="text-ink-faint transition-colors group-hover:text-ember" aria-hidden />
                  </span>
                  <span className="mt-6 font-display text-[24px] leading-tight tracking-[-0.015em] text-ink">{c.title}</span>
                  {c.agent && <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ember-deep">{c.agent}</span>}
                </a>
              </li>
            ))}
            {/* Odd count: the spare cell becomes an invitation, not a hole */}
            {useCases.length % 2 === 1 && (
              <li className="hidden bg-void sm:block">
                <Link to="/contact" className="group flex h-full flex-col p-6 md:p-7">
                  <Perimeter tone="light" className="flex h-full flex-col justify-between p-5">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember">Not listed here?</span>
                    <span className="mt-6 font-display text-[24px] leading-tight tracking-[-0.015em] text-phos">
                      Bring us your {label} workflow.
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

      {/* The cases */}
      <section className="px-7 pb-8">
        <div className="mx-auto max-w-6xl">
          {useCases.map((c, i) => <Story key={c.title} c={c} index={i} />)}
        </div>
      </section>

      {/* Close */}
      <section className="relative overflow-hidden bg-void px-7 py-16 text-white md:py-20">
        <div className="relative mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 className="max-w-[16ch] font-display text-[36px] leading-[1.04] tracking-[-0.025em] text-phos md:text-[52px]">
              Talk to us about your <span className="text-ember">{label}</span> deployment.
            </h2>
            <p className="mt-5 max-w-[46ch] text-[16.5px] leading-relaxed text-ghost">
              A focused call where we map your sector&apos;s regulatory constraints to a concrete
              deployment. <span className="text-phos">Zero jargon, zero commitment.</span>
            </p>
            <div className="mt-8">
              <Button to="/contact" variant="ember">Book a call</Button>
            </div>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ghost">Other industries</p>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {others.map((s) => (
                <li key={s.id}>
                  <Link
                    to={`/industry/${s.id}`}
                    className="group flex items-center justify-between gap-3 border-t border-white/15 py-3.5 transition-colors"
                  >
                    <span className="font-display text-[20px] tracking-[-0.01em] text-phos transition-colors group-hover:text-ember">{s.label}</span>
                    <ArrowRight size={16} strokeWidth={2} className="text-ghost transition-colors group-hover:text-ember" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export default IndustryDetail;
