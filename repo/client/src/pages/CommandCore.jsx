import { FileDown } from 'lucide-react';
import SEO, { faqJsonLd } from '../components/ui/SEO';
import { Section } from '../components/site/Section';
import { Button } from '../components/site/Button';
import { PageField } from '../components/site/PageField';
import { SceneFilm } from '../components/site/SceneFilm';
import { Label } from '../components/site/Layout';
import { CtaBand } from '../components/site/Shell';
import { ComplianceBadges } from '../components/site/ComplianceBadges';
import { hardwareGroup } from '../data/compliance';
import { tiers, headlineClaims, governance, kogo, businessApps, appsIntro, commandCoreFaq } from '../data/commandcore';
import { PricingFaq } from '../components/pricing/PricingFaq';

import { GuideLinks } from '../components/site/GuideLinks';
import { Img } from '../components/ui/Img';

const SPECS_PDF = '/downloads/arinox-commandcore-specs.pdf';

const tierImages = {
  s: '/images/commandcore/commandcore-s1.webp',
  m: '/images/commandcore/commandcore-m1.webp',
  xl: '/images/commandcore/commandcore-xl2.webp',
};

const CommandCore = () => (
  <>
    <SEO
      title="CommandCore™ | Arinox AI"
      description="CommandCore is Arinox's sovereign AI micro-datacenter: compute, models, KOGO and governance inside your perimeter. Fully air-gapped."
      canonical="https://www.arinox.ai/commandcore"
      jsonLd={[faqJsonLd(commandCoreFaq.items, 'https://www.arinox.ai/commandcore'), {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'CommandCore',
        category: 'Sovereign on-premises AI infrastructure',
        description:
          'Self-contained AI micro-datacenter, compute, models, the KOGO agentic layer, and governance inside your perimeter. Fully air-gapped, built in India.',
        brand: { '@type': 'Brand', name: 'Arinox AI' },
        manufacturer: { '@type': 'Organization', name: 'Arinox AI', url: 'https://www.arinox.ai' },
      }]}
    />
    <div className="hm-dark">

    <section className="relative overflow-hidden px-7 pb-8 pt-20 md:pt-28">
      <PageField shape="orbit" side="back" />
      <div className="relative mx-auto grid max-w-[68.5rem] items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
        <div className="text-center lg:text-left">
          <div className="mb-5 flex justify-center lg:justify-start"><Label>Sovereign · on-premises · air-gapped</Label></div>
          <h1 className="one-word font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] md:text-[3.875rem]">
            Command<span className="italic text-ember">Core™</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[540px] text-lg leading-relaxed text-ink-soft lg:mx-0">
            The machine itself, in your building, answering to nobody&apos;s cloud. Same agents,
            same governance as every Arinox deployment.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Button to="/contact" variant="ember">Book a call</Button>
            <Button href={SPECS_PDF} download variant="dark">
              <FileDown size={17} strokeWidth={2.2} />
              Download specs
            </Button>
          </div>
        </div>

        <div className="product-stage relative mx-auto w-full max-w-[520px] overflow-hidden rounded-2xl border border-line p-8">
          <Img src={tierImages.xl} alt="CommandCore XL" className="mx-auto w-full drop-shadow-[0_34px_54px_rgba(11,11,13,0.25)]" />
        </div>
      </div>
    </section>

    {/* Headline claims */}
    <Section border={false}>
      <div className="grid gap-10 md:grid-cols-3">
        {headlineClaims.map((c) => (
          <div key={c.big} className="border-t border-ink/80 pt-6">
            <p className="num font-display text-[2.375rem] leading-none tracking-[-0.03em]">{c.big}</p>
            <p className="mt-3 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-ember-deep">{c.small}</p>
            <p className="mt-3 text-[0.90625rem] leading-relaxed text-ink-soft">{c.note}</p>
          </div>
        ))}
      </div>
    </Section>

    {/* Lineup, spec sheet */}
    <Section border>
      <Label>The lineup</Label>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl font-display text-[2.125rem] leading-[1.08] tracking-[-0.02em] md:text-[2.875rem]">
          Three machines. One operating system.
        </h2>
        <p className="max-w-sm text-[0.9375rem] leading-relaxed text-ink-soft">
          Pick the footprint that fits the room. Every form factor runs the same agents and the
          same governance.
        </p>
      </div>

      <div className="mt-12 border-t border-ink/80">
        {tiers.map((m) => (
          <div key={m.id} className="grid items-center gap-8 border-b border-line py-8 md:grid-cols-[0.9fr_1.1fr] md:gap-14">
            <div className="product-stage relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl border border-line p-8">
              <Img
                src={tierImages[m.id]}
                alt={m.name}
                loading="lazy"
                className="max-h-full w-auto object-contain drop-shadow-[0_18px_30px_rgba(11,11,13,0.18)]"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-[1.5rem] tracking-[-0.01em]">{m.name}</h3>
                <span className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ember-deep">{m.tagline}</span>
              </div>
              <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-ink-soft">{m.desc}</p>
              <div className="mt-5">
                {m.specs.slice(0, 3).map((s) => (
                  <div key={s.label} className="grid grid-cols-[110px_1fr] gap-4 border-t border-line py-2.5 text-[0.84375rem]">
                    <span className="eyebrow text-ink-faint">{s.label}</span>
                    <span className="font-medium">{s.value[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* The appliance's certifications (the platform's are on the home page) */}
      <div id="certifications" className="scroll-mt-[88px]">
        <ComplianceBadges label="Hardware certifications" items={hardwareGroup.items} className="border-t-0" />
      </div>
    </Section>

    {/* Why a box */}
    <Section border>
      <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <Label>Why a box, not a cloud</Label>
          <h2 className="mt-5 font-display text-[1.875rem] leading-tight tracking-[-0.01em] md:text-[2.5rem]">
            Compliance is where the compute sits.
          </h2>
          <p className="mt-4 max-w-lg text-[1rem] leading-relaxed text-ink-soft">
            A model that never leaves the building cannot leak. CommandCore puts the compute, the
            data, and the audit trail inside your walls, and leaves them there.
          </p>
        </div>
        <div className="border-t border-ink/80">
          {governance.map((g) => (
            <div key={g.title} className="border-b border-line py-5">
              <p className="font-display text-[1.125rem] tracking-[-0.01em]">{g.title}</p>
              <p className="mt-1.5 text-[0.90625rem] leading-relaxed text-ink-soft">{g.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>

    {/* KOGO OS, the agentic layer (#kogo is linked from Home) */}
    <Section border id="kogo" className="scroll-mt-[72px]">
      <Label>The agentic layer &middot; {kogo.name}</Label>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className="max-w-2xl font-display text-[2rem] leading-[1.08] tracking-[-0.02em] md:text-[2.625rem]">
          Infrastructure becomes work.
        </h2>
        <p className="max-w-sm text-[0.9375rem] leading-relaxed text-ink-soft">
          Sitting on the data layer, {kogo.name} turns that infrastructure into agents that plan,
          act and stay accountable.
        </p>
      </div>
      <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <SceneFilm name="arm" />
        <div>
          <p className="text-[1.0625rem] leading-relaxed text-ink-soft">{kogo.desc}</p>
          <div className="mt-6">
            {kogo.points.map((p) => (
              <div key={p} className="border-b border-line py-3 text-[0.90625rem] leading-relaxed text-ink-soft">{p}</div>
            ))}
          </div>
        </div>
      </div>
    </Section>

    {/* Included applications */}
    <Section dark border={false}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Label dark>{appsIntro.overline}</Label>
          <h2 className="mt-5 max-w-2xl font-display text-[2.125rem] leading-[1.08] tracking-[-0.02em] text-phos md:text-[2.875rem]">
            {appsIntro.title}
          </h2>
        </div>
        <p className="max-w-sm text-[0.9375rem] leading-relaxed text-ghost">{appsIntro.side}</p>
      </div>
      <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
        <p className="text-[1.0625rem] leading-relaxed text-ghost">{appsIntro.lead}</p>
        <SceneFilm name="suite" />
      </div>
      <div className="mt-10 grid gap-x-16 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {businessApps.map((a) => (
          <div key={a.name} className="border-t border-white/20 pt-6">
            <p className="eyebrow text-ember">{a.name}</p>
            {a.full && (
              <p className="mt-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-ghost">{a.full}</p>
            )}
            <p className="mt-3 text-[0.90625rem] leading-relaxed text-ghost">{a.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button to="/contact" variant="ghostDark" size="sm">{appsIntro.cta}</Button>
        <span className="font-mono text-[0.71875rem] uppercase tracking-[0.08em] text-ghost">{appsIntro.foot}</span>
      </div>
    </Section>

    <Section border id="faq" className="scroll-mt-[72px]">
      <Label>FAQ</Label>
      <h2 className="mt-5 font-display text-3xl tracking-[-0.01em] md:text-[2.5rem]">{commandCoreFaq.title}</h2>
      <div className="mt-8 max-w-[860px]">
        <PricingFaq items={commandCoreFaq.items} />
      </div>
      <GuideLinks slugs={['what-is-commandcore', 'what-is-kogo-os', 'air-gapped-vs-cloud-ai']} />
    </Section>

    </div>

    <CtaBand
      field="shield"
      title="Ask for the benchmarks."
      offer={
        <>
          We&apos;ll run your workload on the appliance before you commit.{' '}
          <b className="font-medium text-white">Seeing beats believing.</b>
        </>
      }
    />
  </>
);

export default CommandCore;
