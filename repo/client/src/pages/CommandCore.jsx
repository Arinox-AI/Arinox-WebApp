import SEO from '../components/ui/SEO';
import { Section } from '../components/site/Section';
import { Button, ArrowLink } from '../components/site/Button';
import { HalftoneBackground } from '../components/site/HalftoneBackground';
import { Label } from '../components/site/Layout';
import { CtaBand } from '../components/site/Shell';
import { tiers, headlineClaims, governance, kogo, businessApps, deployOptions, appsIntro, commandCoreFaq } from '../data/commandcore';
import { PricingFaq } from '../components/pricing/PricingFaq';

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: commandCoreFaq.items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const SPECS_PDF = '/downloads/arinox-commandcore-specs.pdf';

const tierImages = {
  s: '/images/commandcore/commandcore-s1.webp',
  m: '/images/commandcore/commandcore-m1.webp',
  xl: '/images/commandcore/commandcore-xl2.webp',
};
/* 800px + 1400px sources (square) so phones don't download the full master. */
const srcSet = (src) => `${src.replace('.webp', '-800.webp')} 800w, ${src} 1400w`;

const CommandCore = () => (
  <>
    <SEO
      title="CommandCore™ | Sovereign AI Platform | Arinox AI"
      description="CommandCore is Arinox's sovereign AI micro-datacenter: compute, models, the KOGO OS agentic layer and governance inside your perimeter. Fully air-gapped."
      canonical="https://www.arinox.ai/commandcore"
      jsonLd={[faqJsonLd, {
        '@context': 'https://schema.org',
        '@type': 'Product',
        '@id': 'https://www.arinox.ai/commandcore#product',
        url: 'https://www.arinox.ai/commandcore',
        name: 'CommandCore',
        category: 'Sovereign on-premises AI infrastructure',
        description:
          'Self-contained AI micro-datacenter, compute, models, the KOGO OS agentic layer, and governance inside your perimeter. Fully air-gapped, built in India.',
        brand: { '@type': 'Brand', name: 'Arinox AI' },
        manufacturer: { '@id': 'https://www.arinox.ai/#organization' },
      }]}
    />

    <section className="relative overflow-hidden px-7 pb-8 pt-20 md:pt-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-70" aria-hidden>
        <HalftoneBackground dotSize={4} spacing={20} dotColor="#ff6301" opacity={0.35} gradient={{ type: 'linear', angle: 90 }} />
      </div>
      <div className="relative mx-auto grid max-w-[68.5rem] items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
        <div className="text-center lg:text-left">
          <div className="mb-5 flex justify-center lg:justify-start"><Label>Sovereign · on-premises · air-gapped</Label></div>
          <h1 className="font-display text-[40px] leading-[1.06] tracking-[-0.025em] md:text-[62px]">
            Command<span className="italic text-ember">Core™</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[540px] text-lg leading-relaxed text-ink-soft lg:mx-0">
            The machine itself, air-gapped, in your building, answering to nobody&apos;s cloud.
            Same agents, same governance, zero egress.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Button to="/get-started?start=book" variant="ember">Book a call</Button>
            <ArrowLink href={SPECS_PDF} download>Download specs</ArrowLink>
          </div>
        </div>

        <div className="product-stage relative mx-auto w-full max-w-[520px] overflow-hidden rounded-2xl border border-line p-8">
          {/* The LCP element: fetched first, sized so nothing shifts. */}
          <img
            src={tierImages.xl}
            srcSet={srcSet(tierImages.xl)}
            sizes="(min-width: 1024px) 456px, calc(100vw - 120px)"
            width="1400"
            height="1400"
            // React 18 only passes the lowercase attribute through (the
            // camelCase prop arrives in React 19); spread keeps lint quiet.
            {...{ fetchpriority: 'high' }}
            alt="CommandCore XL"
            className="mx-auto h-auto w-full drop-shadow-[0_34px_54px_rgba(11,11,13,0.25)]"
          />
        </div>
      </div>
    </section>

    {/* Headline claims */}
    <Section border={false}>
      <div className="grid gap-10 md:grid-cols-3">
        {headlineClaims.map((c) => (
          <div key={c.big} className="border-t border-ink/80 pt-6">
            <p className="num font-display text-[38px] leading-none tracking-[-0.03em]">{c.big}</p>
            <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.12em] text-ember-deep">{c.small}</p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">{c.note}</p>
          </div>
        ))}
      </div>
    </Section>

    {/* Lineup, spec sheet */}
    <Section border margin eyebrow="The lineup">
      <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] md:text-[46px]">
          Three machines. One operating system.
        </h2>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">
          Pick the footprint that fits the room. Every form factor runs the same agents, the same
          governance, and the same zero-egress promise.
        </p>
      </div>

      <div className="mt-12 border-t border-ink/80">
        {tiers.map((m) => (
          <div key={m.id} className="grid items-center gap-8 border-b border-line py-8 md:grid-cols-[0.9fr_1.1fr] md:gap-14">
            <div className="product-stage relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl border border-line p-8">
              <img
                src={tierImages[m.id]}
                srcSet={srcSet(tierImages[m.id])}
                sizes="(min-width: 768px) 360px, calc(100vw - 120px)"
                width="1400"
                height="1400"
                alt={m.name}
                loading="lazy"
                className="max-h-full w-auto object-contain drop-shadow-[0_18px_30px_rgba(11,11,13,0.18)]"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-[24px] tracking-[-0.01em]">{m.name}</h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ember-deep">{m.tagline}</span>
              </div>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">{m.desc}</p>
              <div className="mt-5">
                {m.specs.slice(0, 3).map((s) => (
                  <div key={s.label} className="grid grid-cols-[110px_1fr] gap-4 border-t border-line py-2.5 text-[13.5px]">
                    <span className="eyebrow text-ink-faint">{s.label}</span>
                    <span className="font-medium">{s.value[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>

    {/* The fork: where it runs */}
    <Section dark border={false}>
      <Label dark>{deployOptions.overline}</Label>
      <h2 className="mt-5 max-w-2xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] text-phos md:text-[46px]">
        {deployOptions.title}
      </h2>
      <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ghost">{deployOptions.lead}</p>
      <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-3">
        {deployOptions.options.map((d) => (
          <div key={d.t} className="border-t border-white/20 pt-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-[22px] tracking-[-0.01em] text-phos">{d.t}</h3>
              {d.sovereign && (
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ember">Max sovereignty</span>
              )}
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ghost">{d.d}</p>
            <ul className="mt-6">
              {d.li.map((l) => (
                <li key={l} className="border-b border-white/10 py-2.5 text-sm text-ghost last:border-b-0">{l}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>

    {/* Why a box */}
    <Section border margin eyebrow="Why a box, not a cloud">
      <div className="mt-5 grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div>
          <h2 className="font-display text-[30px] leading-tight tracking-[-0.01em] md:text-[40px]">
            Compliance is where the compute sits.
          </h2>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-soft">
            A model that never leaves the building cannot leak. CommandCore puts the compute, the
            data, and the audit trail inside your walls, and leaves them there.
          </p>
        </div>
        <div className="border-t border-ink/80">
          {governance.map((g) => (
            <div key={g.title} className="border-b border-line py-5">
              <p className="font-display text-[18px] tracking-[-0.01em]">{g.title}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{g.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>

    {/* KOGO OS, the agentic layer (#kogo is linked from Home) */}
    <Section border id="kogo" className="scroll-mt-[72px]" margin eyebrow={<>The agentic layer &middot; {kogo.name}</>}>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className="max-w-2xl font-display text-[32px] leading-[1.08] tracking-[-0.02em] md:text-[42px]">
          Infrastructure becomes work.
        </h2>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">
          Sitting on the data layer, {kogo.name} turns that infrastructure into agents that plan,
          act and stay accountable.
        </p>
      </div>
      <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">{kogo.desc}</p>
      <div className="mt-10 grid gap-x-16 gap-y-0 sm:grid-cols-2">
        {kogo.points.map((p) => (
          <div key={p} className="border-b border-line py-3.5 text-[14.5px] leading-relaxed text-ink-soft">{p}</div>
        ))}
      </div>
    </Section>

    {/* Included applications */}
    <Section border margin eyebrow={appsIntro.overline}>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="max-w-2xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] md:text-[46px]">
            {appsIntro.title}
          </h2>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">{appsIntro.side}</p>
      </div>
      <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">{appsIntro.lead}</p>
      <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {businessApps.map((a) => (
          <div key={a.name} className="border-t border-ink/80 pt-6">
            <p className="eyebrow text-ember-deep">{a.name}</p>
            {a.full && (
              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">{a.full}</p>
            )}
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">{a.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <ArrowLink to="/get-started?start=message">{appsIntro.cta}</ArrowLink>
        <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">{appsIntro.foot}</span>
      </div>
    </Section>

    <Section border id="faq" className="scroll-mt-[72px]" margin eyebrow="FAQ">
      <h2 className="font-display text-3xl tracking-[-0.01em] md:text-[40px]">{commandCoreFaq.title}</h2>
      <div className="mt-8 max-w-[860px]">
        <PricingFaq items={commandCoreFaq.items} />
      </div>
    </Section>

    <CtaBand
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
