import { PauseMotion } from '../components/site/PageField';
import { SceneFilm } from '../components/site/SceneFilm';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowDown, ChevronDown } from 'lucide-react';
import SEO, { serviceJsonLd } from '../components/ui/SEO';
import { Img } from '../components/ui/Img';
import { Button } from '../components/site/Button';
import { Perimeter } from '../components/site/Perimeter';
import { industryList, getIndustry, caseSlug } from '../data/industryProfiles';
import { metricBasis } from '../data/caseStudies';
import { industryScene } from '../data/industryScenes';

/* ─── Industry page (/industry/:id) ─────────────────────────
   The industry's own 3D scene opens the page, then its real figures, the
   list of what we have built, each case told as challenge and outcome, and
   a close. The architecture folds with native <details>, so every word is
   in the HTML. */

/* The words people search with, where our short label is an abbreviation */
const SEARCH_NAME = { bfsi: 'Banking & Financial Services', fmcg: 'FMCG & Consumer Goods' };

const List = ({ items }) => (
  <ul className="space-y-1.5">
    {items.map((p) => (
      <li key={p} className="flex gap-2.5 text-[0.9375rem] leading-relaxed text-ink-soft">
        <span className="mt-[11px] h-px w-2.5 shrink-0 bg-ember" aria-hidden />
        {p}
      </li>
    ))}
  </ul>
);

const Story = ({ c }) => {
  const { metrics = [], architecture = [], capabilities = [] } = c;
  const slug = caseSlug(c.title);
  const notes = c.agentNote ? c.agentNote.split(' · ') : [];
  const hasDetail = architecture.length > 0 || capabilities.length > 0 || c.integrations;

  return (
    <article id={slug} className="scroll-mt-24 border-t border-ink/80 py-12 md:py-16">
      {/* Header: agent, title */}
      <header>
        <div>
          {c.agent && <p className="font-mono text-[0.71875rem] uppercase tracking-[0.14em] text-ember-deep">{c.agent}</p>}
          <h3 className="mt-2 font-display text-[1.875rem] leading-[1.06] tracking-[-0.02em] md:text-[2.625rem]">{c.title}</h3>
        </div>
      </header>

      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {/* The challenge and the outcome, side by side (original labels) */}
          <div className="grid items-stretch gap-4 md:grid-cols-2">
            <div className="rounded-card border border-line bg-white p-6">
              <h4 className="font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-ink-faint">The challenge</h4>
              <p className="mt-3 text-[1rem] leading-relaxed text-ink-soft">{c.problem}</p>
            </div>
            <div className="rounded-card bg-void p-6 text-white">
              <h4 className="font-sans text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-ember">Outcome</h4>
              <p className="mt-3 text-[1rem] leading-relaxed text-phos">{c.outcome}</p>
            </div>
          </div>

          {c.how && (
            <div className="mt-8 grid gap-x-8 gap-y-2 md:grid-cols-[140px_1fr]">
              <h4 className="font-sans text-[0.9375rem] font-semibold text-ink">How it works</h4>
              <p className="max-w-[68ch] text-[1.03125rem] leading-relaxed text-ink">{c.how}</p>
            </div>
          )}

          {hasDetail && (
            <details className="group mt-8 border-y border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-sans text-[0.9375rem] font-semibold text-ink transition-colors hover:text-ember-deep [&::-webkit-details-marker]:hidden">
                {[architecture.length && 'Capability architecture', capabilities.length && 'Capabilities', c.integrations && 'Deployment'].filter(Boolean).join(' · ')}
                <ChevronDown size={18} strokeWidth={2} className="shrink-0 text-ember transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="space-y-7 pb-7 pt-2">
                {architecture.length > 0 && (
                  <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                    <h5 className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember-deep sm:col-span-2">Capability architecture</h5>
                    {architecture.map((a) => (
                      <div key={a.title}>
                        <h5 className="font-sans text-[0.9375rem] font-semibold text-ink">{a.title}</h5>
                        <div className="mt-2"><List items={a.points} /></div>
                      </div>
                    ))}
                  </div>
                )}
                {capabilities.length > 0 && (
                  <div>
                    <h5 className="font-sans text-[0.9375rem] font-semibold text-ink">Capabilities</h5>
                    <div className="mt-2"><List items={capabilities} /></div>
                  </div>
                )}
                {c.integrations && (
                  <div>
                    <h5 className="font-sans text-[0.9375rem] font-semibold text-ink">Deployment</h5>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{c.integrations}</p>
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
                  <li key={n} className="flex gap-2.5 text-[0.875rem] leading-snug text-ink-soft">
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
                    <div key={m.label} className="flex flex-col">
                      <dt className="mt-1.5 text-[0.875rem] leading-snug text-ink-soft">{m.label}</dt>
                      <dd className={`num order-first font-display leading-none tracking-[-0.02em] text-ink ${long ? 'text-[1.375rem]' : 'text-[2.125rem]'}`}>{m.value}</dd>
                      {basis && (
                        <dd className="mt-0.5 font-mono text-[0.65625rem] uppercase tracking-[0.1em] text-ink-faint" title={basis.title}>{basis.tag}</dd>
                      )}
                    </div>
                  );
                })}
              </dl>
            )}
            {c.proofNote && <p className="mt-5 text-[0.78125rem] leading-relaxed text-ink-faint">{c.proofNote}</p>}
            <Link
              to={`/case-studies/${slug}`}
              className={`flex items-center justify-between font-sans text-[0.875rem] font-semibold text-ember-deep transition-colors hover:text-ink ${notes.length || metrics.length || c.proofNote ? 'mt-6 border-t border-line pt-4' : ''}`}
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
        <h1 className="font-display text-[1.875rem] leading-tight tracking-[-0.01em] md:text-[2.25rem]">Industry not found.</h1>
        <Link to="/case-studies" className="inline-flex items-center gap-2 py-3 text-[0.875rem] font-medium text-ember-deep hover:text-ink">
          <ArrowLeft size={15} strokeWidth={2.2} />
          All industries
        </Link>
      </div>
    );
  }

  const { label, regHook, summary, meta, useCases, highlights, record } = industry;
  const others = industryList.filter((s) => s.id !== industry.id);
  const constraints = regHook.split(' · ').map((s) => s.charAt(0).toUpperCase() + s.slice(1));
  const url = `https://www.arinox.ai/industry/${industry.id}`;

  return (
    <>
      <SEO
        title={`AI for ${SEARCH_NAME[id] || label} | Arinox AI`}
        description={meta}
        canonical={url}
        breadcrumbs={[{ name: 'Industries', url: 'https://www.arinox.ai/case-studies' }]}
        jsonLd={[
          serviceJsonLd({ name: `Private AI for ${label}`, description: summary, url, serviceType: 'AI infrastructure and agents' }),
          {
            '@type': 'ItemList',
            name: `${label} case studies`,
            itemListElement: useCases.map((c, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: c.title,
              url: `https://www.arinox.ai/case-studies/${caseSlug(c.title)}`,
            })),
          },
        ]}
      />

      <div className="hm-dark">
      <section className="suite-open suite-open--long">
        <div className="suite-open__scene"><SceneFilm name={industryScene[industry.id]} /></div>
        <PauseMotion className="pf-pause" />
        <div className="suite-open__text">
          <Link to="/case-studies" className="suite-open__back">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            All industries
          </Link>
          <p className="suite-open__kind">{label}</p>
          <h1>{industry.h1Lead} {industry.h1Accent}</h1>
          <p className="suite-open__lead">{summary}</p>
          <div className="suite-open__acts">
            <Link className="hm-btn hm-btn--ember" to="/contact">Book a call</Link>
            <a className="hm-link" href="#built">See what we have built</a>
          </div>
        </div>
      </section>

      {record && (
        <section className="ind-record">
          <div>
            <Img src={record.logo.src} alt={record.logo.alt} width={87} height={66} />
            <h2>{record.title}</h2>
          </div>
          <dl>
            {record.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="ind-facts">
        {highlights.length > 0 && (
          <dl>
            {highlights.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd className="num">{m.value}</dd>
                {m.tag && <dd className="ind-tag" title={metricBasis[m.basis]?.title}>{m.tag}</dd>}
              </div>
            ))}
          </dl>
        )}
        <p>Regulatory context: {constraints.join(', ')}</p>
      </section>

      {/* Overview — numbered grid of deployments */}
      <section id="built" className="scroll-mt-20 px-7 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="max-w-[18ch] font-display text-[2.125rem] leading-[1.05] tracking-[-0.02em] md:text-[3rem]">
              What we have built for {label}.
            </h2>
          </div>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            {useCases.map((c) => (
              <li key={c.title} className="bg-paper">
                <a href={`#${caseSlug(c.title)}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-white md:p-7">
                  <span className="flex items-start justify-between gap-4">
                    <span className="font-display text-[1.5rem] leading-tight tracking-[-0.015em] text-ink">{c.title}</span>
                    <ArrowDown size={18} strokeWidth={2} className="text-ink-faint transition-colors group-hover:text-ember" aria-hidden />
                  </span>
                  {c.agent && <span className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember-deep">{c.agent}</span>}
                </a>
              </li>
            ))}
            {/* Odd count: the spare cell becomes an invitation, not a hole */}
            {useCases.length % 2 === 1 && (
              <li className="hidden bg-void sm:block">
                <Link to="/contact" className="group flex h-full flex-col p-6 md:p-7">
                  <Perimeter tone="light" className="flex h-full flex-col justify-between p-5">
                    <span className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ember">Not listed here?</span>
                    <span className="mt-6 font-display text-[1.5rem] leading-tight tracking-[-0.015em] text-phos">
                      Bring us your {label} workflow.
                    </span>
                    <span className="mt-4 inline-flex items-center gap-2 font-sans text-[0.875rem] font-semibold text-phos transition-colors group-hover:text-ember">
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
          {useCases.map((c) => <Story key={c.title} c={c} />)}
        </div>
      </section>

      {/* Close */}
      <section className="relative overflow-hidden bg-void px-7 py-16 text-white md:py-20">
        <div className="relative mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h2 className="max-w-[16ch] font-display text-[2.25rem] leading-[1.04] tracking-[-0.025em] text-phos md:text-[3.25rem]">
              Talk to us about your <span className="text-ember">{label}</span> deployment.
            </h2>
            <p className="mt-5 max-w-[46ch] text-[1.03125rem] leading-relaxed text-ghost">
              A focused call where we map your sector&apos;s regulatory constraints to a concrete
              deployment. <span className="text-phos">Zero jargon, zero commitment.</span>
            </p>
            <div className="mt-8">
              <Button to="/contact" variant="ember">Book a call</Button>
            </div>
          </div>
          <div>
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ghost">Other industries</p>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {others.map((s) => (
                <li key={s.id}>
                  <Link
                    to={`/industry/${s.id}`}
                    className="group flex items-center justify-between gap-3 border-t border-white/15 py-3.5 transition-colors"
                  >
                    <span className="font-display text-[1.25rem] tracking-[-0.01em] text-phos transition-colors group-hover:text-ember">{s.label}</span>
                    <ArrowRight size={16} strokeWidth={2} className="text-ghost transition-colors group-hover:text-ember" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      </div>
    </>
  );
};

export default IndustryDetail;
