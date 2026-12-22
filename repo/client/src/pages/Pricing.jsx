import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEO, { faqJsonLd } from '../components/ui/SEO';
import { Label } from '../components/site/Layout';
import { Section } from '../components/site/Section';
import { IndexStrip } from '../components/site/IndexStrip';
import { Button } from '../components/site/Button';
import { CtaBand } from '../components/site/Shell';
import { PageField } from '../components/site/PageField';
import { Reveal } from '../components/pricing/Reveal';
import { PricingFaq } from '../components/pricing/PricingFaq';
import { discoveryHref } from '../components/pricing/links';
import { track } from '../components/pricing/track';
import { PanelCell } from '../components/site/PanelCell';
import { SceneFilm } from '../components/site/SceneFilm';
import { Img } from '../components/ui/Img';
import {
  pricingHero,
  plans,
  deployIntro,
  deployTable,
  discoverySteps,
  factors,
  inEvery,
  pricingFaq,
  closingBand,
} from '../data/pricing';

/* One looping scene per plan, in the order of plans.items: levels climbed one
 * at a time, one core out to every team, pieces joined into one of a kind. */
const PLAN_SCENES = ['dock', 'rollout', 'custom'];

/* One picture per deployment option, in the order of deployTable.columns.
 * The last is the real machine. */
const DeployPicture = ({ i }) => (
  <div className="price-where">
    {i < 2 ? (
      <SceneFilm name={['cloud', 'vpc'][i]} />
    ) : (
      <Img src="/images/commandcore/commandcore-xl2-800.webp" alt="CommandCore XL" loading="lazy" />
    )}
  </div>
);

/* Pricing. No toggles and no price figure: the number is shared in a
 * conversation. */
export default function Pricing() {
  useEffect(() => {
    track('pricing_view');
  }, []);

  return (
    <>
      <SEO
        title="Pricing | Arinox AI"
        description="Outcome-based pricing in three plans: Platform, Enterprise and Custom build. No seat fees; your price is shared after a short intake and a call."
        canonical="https://www.arinox.ai/pricing"
        jsonLd={faqJsonLd(pricingFaq.items, 'https://www.arinox.ai/pricing')}
      />

      <div className="hm-dark">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line px-7 pb-12 pt-16 md:pt-24">
        <PageField shape="bars" />
        <div className="relative mx-auto grid max-w-[68.5rem] items-center gap-10 lg:grid-cols-[1.35fr_0.65fr]">
          <Reveal>
            <Label>{pricingHero.eyebrow}</Label>
            <h1 className="mt-5 max-w-3xl font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] md:text-[3.875rem]">
              {pricingHero.titleA}
              <br />
              {pricingHero.titleB} <span className="italic text-ember">{pricingHero.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-[560px] text-lg leading-relaxed text-ink-soft">{pricingHero.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button
                to={discoveryHref('hero')}
                variant="ember"
                onClick={() => track('cta_click', { cta: 'hero' })}
              >
                {pricingHero.ctaPrimary} <ArrowRight size={14} strokeWidth={2.2} aria-hidden />
              </Button>
              <Link
                to="/get-started?start=book"
                onClick={() => track('cta_click', { cta: 'hero-talk' })}
                className="inline-flex items-center gap-2 border-b border-line pb-1 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-ink transition-colors hover:border-ink"
              >
                {pricingHero.ctaSecondary}
              </Link>
            </div>
            <p className="mt-6 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">
              {pricingHero.microcopy}
            </p>
          </Reveal>
          <div className="pf-space" aria-hidden />
        </div>
      </section>

      <IndexStrip
        items={[
          { n: '01', label: 'Plans', href: '#plans' },
          { n: '02', label: 'Where it runs', href: '#deploy' },
          { n: '03', label: 'How pricing works', href: '#how' },
        ]}
      />

      {/* ── Plans ────────────────────────────────────────────────── */}
      <Section id="plans" className="scroll-mt-[72px]" border={false} eyebrow={plans.eyebrow} title={plans.title} sub={plans.note}>
        <ul className="hm-panel hm-panel--plans">
          {plans.items.map((p, i) => (
            <PanelCell key={p.name} turn={i}>
              <SceneFilm name={PLAN_SCENES[i]} />
              <div className="hm-cell__text">
                <h3>{p.name}</h3>
                <p className="price-for">{p.forWhom}</p>
                <p className="price-label">{plans.stagesLabel}</p>
                <ol>
                  {p.stages.map((st) => (
                    <li key={st.t}>
                      <b>{st.t}</b>
                      <span>{st.d}</span>
                    </li>
                  ))}
                </ol>
                <p className="price-basis">{p.priced}</p>
                <Link
                  to={p.to}
                  onClick={() => track('cta_click', { cta: `plan-${p.name.toLowerCase().replace(/\s+/g, '-')}` })}
                  className="hm-link"
                >
                  {p.cta}
                </Link>
              </div>
            </PanelCell>
          ))}
        </ul>
      </Section>

      {/* ── Where it runs ────────────────────────────────────────── */}
      <Section id="deploy" className="scroll-mt-[72px]" eyebrow={deployIntro.eyebrow} title={deployIntro.title} sub={deployIntro.note}>
        {/* Desktop: one hairline table, no cell fills */}
        <table className="hidden w-full table-fixed border-collapse text-left md:table">
          <thead>
            <tr className="border-b border-t border-line border-t-ink/80">
              <th scope="col" className="w-[18%] py-4 pr-6"><span className="sr-only">Option</span></th>
              {deployTable.columns.map((c, i) => (
                <th key={c.t} scope="col" className="py-4 pr-6 align-top font-normal">
                  <DeployPicture i={i} />
                  <span className="block font-display text-[1.3125rem] tracking-[-0.01em] text-ink">{c.t}</span>
                  {c.sovereign && (
                    <span className="mt-1 block font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember-deep">{deployTable.sovereignLabel}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {deployTable.rows.map((r) => (
              <tr key={r.label} className="border-b border-line">
                <th scope="row" className="py-3.5 pr-6 align-baseline font-mono text-[0.71875rem] font-normal uppercase tracking-[0.1em] text-ink-faint">{r.label}</th>
                {r.cells.map((v, i) => (
                  <td key={deployTable.columns[i].t} className="py-3.5 pr-6 align-baseline text-[0.9375rem] leading-relaxed text-ink-soft">{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile: each option stacked as label / value rows, no horizontal scroll */}
        <div className="space-y-10 md:hidden">
          {deployTable.columns.map((c, i) => (
            <div key={c.t} className="border-t border-ink/80 pt-5">
              <DeployPicture i={i} />
              <h3 className="font-display text-[1.3125rem] tracking-[-0.01em]">{c.t}</h3>
              {c.sovereign && (
                <p className="mt-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember-deep">{deployTable.sovereignLabel}</p>
              )}
              <dl className="mt-4">
                {deployTable.rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 border-b border-line py-3">
                    <dt className="pt-0.5 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">{r.label}</dt>
                    <dd className="text-[0.90625rem] leading-relaxed text-ink-soft">{r.cells[i]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <p className="mt-6 text-[0.875rem] text-ink-soft">
          No cloud of your own?{' '}
          <Link to="/infrastructure" className="underline decoration-ember underline-offset-4 hover:text-ink">We bundle the infrastructure</Link>.
        </p>
      </Section>

      {/* ── How pricing works ────────────────────────────────────── */}
      <Section id="how" className="scroll-mt-[72px]" eyebrow={discoverySteps.eyebrow} title={discoverySteps.title}>
        <ol className="grid gap-x-12 gap-y-10 md:grid-cols-3">
          {discoverySteps.steps.map((s, i) => (
            <li key={s.title} className="border-t border-ink/80 pt-7">
              <span className="num font-display text-[2.75rem] leading-none tracking-[-0.03em] text-ink-faint">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-5 font-display text-[1.375rem] tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>

        <p className="mt-16 font-mono text-[0.71875rem] uppercase tracking-[0.1em] text-ink-faint">{factors.label}</p>
        <ul className="mt-4 grid border-t border-ink/80 md:grid-cols-2 md:gap-x-14">
          {factors.items.map((f) => (
            <li key={f.title} className="border-b border-line py-4">
              <h3 className="font-display text-[1.1875rem] tracking-[-0.01em]">{f.title}</h3>
              <p className="mt-1 text-[0.90625rem] leading-relaxed text-ink-soft">{f.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── In every engagement ──────────────────────────────────── */}
      <Section eyebrow={inEvery.eyebrow} title={inEvery.title}>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {inEvery.items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.05}>
              <div className="border-t-2 border-ink pt-5">
                <span className="num font-mono text-[0.6875rem] text-ember-deep">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 font-display text-[1.25rem] tracking-[-0.01em]">{item.title}</h3>
                <p className="mt-2.5 text-[0.90625rem] leading-relaxed text-ink-soft">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── FAQ — same Section container as every other block, so its edge lines up ── */}
      <Section id="faq" eyebrow="FAQ" title={pricingFaq.title} className="scroll-mt-[72px]">
        <Reveal>
          <PricingFaq items={pricingFaq.items} />
        </Reveal>
      </Section>

      </div>

      {/* ── Closing band ─────────────────────────────────────────── */}
      <CtaBand
        field="signal"
        title={
          <>
            {closingBand.titleA} <span className="text-ember">{closingBand.titleAccent}</span>
          </>
        }
        offer={closingBand.offer}
        primary={{ label: closingBand.cta, to: discoveryHref('closing') }}
        secondary={{ label: closingBand.talk, to: '/get-started?start=book' }}
        facts={[closingBand.microcopy]}
      />
    </>
  );
}
