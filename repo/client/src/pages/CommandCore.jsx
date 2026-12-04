import SEO from '../components/ui/SEO';
import { Section } from '../components/site/Section';
import { Button, ArrowLink } from '../components/site/Button';
import { Label } from '../components/site/Layout';
import { CtaBand } from '../components/site/Shell';
import { commandCoreIntro, whatItIs, tiers, governance, kogo, commandCoreFaq } from '../data/commandcore';
import Illustration from '../components/site/Illustration';
import { deployOptions } from '../data/site';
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

    {/* Hero: text left, the machine bare on paper right (no card, no glow). */}
    <section className="px-7 pb-14 pt-16 md:pt-24">
      <div className="mx-auto grid max-w-[68.5rem] items-end gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="text-center lg:pb-6 lg:text-left">
          <div className="mb-5 flex justify-center lg:justify-start"><Label>Sovereign · on-premises · air-gapped</Label></div>
          <h1 className="font-display text-[44px] leading-[1.02] tracking-[-0.025em] md:text-[68px]">
            Command<span className="italic text-ember">Core™</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[520px] text-lg leading-relaxed text-ink-soft lg:mx-0">
            The machine itself, air-gapped, in your building, answering to nobody&apos;s cloud.
            Same agents, same governance, zero egress.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
            <Button to="/get-started?start=book" variant="ember">Book a call</Button>
            <ArrowLink href={SPECS_PDF} download>Download specs</ArrowLink>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[540px]">
          {/* The LCP element: fetched first, sized so nothing shifts. */}
          <img
            src={tierImages.xl}
            srcSet={srcSet(tierImages.xl)}
            sizes="(min-width: 1024px) 540px, calc(100vw - 56px)"
            width="1400"
            height="1400"
            // React 18 only passes the lowercase attribute through (the
            // camelCase prop arrives in React 19); spread keeps lint quiet.
            {...{ fetchpriority: 'high' }}
            alt="CommandCore XL"
            className="mx-auto h-auto w-full"
          />
          <figcaption className="mt-2 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-ink/80 pt-3 font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
            <span>CommandCore XL</span>
            <span>2× NVIDIA RTX PRO 6000 Blackwell</span>
          </figcaption>
        </figure>
      </div>
    </section>

    {/* What it is: the definition, then four plain statements */}
    <Section border margin eyebrow="What it is">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <h2 className="font-display text-[28px] leading-[1.18] tracking-[-0.015em] md:text-[36px]">
          {commandCoreIntro.lead}
        </h2>
        <div className="border-t border-ink/80">
          {whatItIs.map((w) => (
            <div key={w.title} className="border-b border-line py-5">
              <p className="font-display text-[18px] tracking-[-0.01em]">{w.title}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{w.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>

    {/* The lineup: three columns, one spec sheet */}
    <Section border margin eyebrow="The lineup">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] md:text-[46px]">
          Three machines. One operating system.
        </h2>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">
          Pick the footprint that fits the room. Every form factor runs the same agents, the same
          governance, and the same zero-egress promise.
        </p>
      </div>

      <div className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-3">
        {tiers.map((m) => (
          <article key={m.id} className="border-t border-ink/80 pt-6">
            <div className="flex h-[200px] items-center justify-center">
              <img
                src={tierImages[m.id]}
                srcSet={srcSet(tierImages[m.id])}
                sizes="(min-width: 768px) 300px, calc(100vw - 56px)"
                width="1400"
                height="1400"
                alt={m.name}
                loading="lazy"
                className="h-full w-auto object-contain"
              />
            </div>
            <h3 className="mt-6 font-display text-[24px] tracking-[-0.01em]">{m.name}</h3>
            <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-deep">{m.tagline}</p>
            <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">{m.desc}</p>
            <dl className="mt-6">
              <div className="border-t border-line py-2.5">
                <dt className="eyebrow text-ink-faint">Accelerator</dt>
                <dd className="mt-1 text-[13.5px] font-medium">{m.accelerator}</dd>
              </div>
              {m.specs.slice(0, 3).map((s) => (
                <div key={s.label} className="border-t border-line py-2.5">
                  <dt className="eyebrow text-ink-faint">{s.label}</dt>
                  <dd className="mt-1 text-[13.5px] font-medium">{s.value[0]}</dd>
                </div>
              ))}
            </dl>
            <p className="eyebrow mt-6 text-ink-faint">Best for</p>
            <ul className="mt-2">
              {m.bestFor.slice(0, 3).map((b) => (
                <li key={b} className="border-t border-line py-2.5 text-[13.5px] text-ink-soft">{b}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>

    {/* Why a box: the one dark statement on the page */}
    <Section dark border={false}>
      <Label dark>Why a box, not a cloud</Label>
      <h2 className="mt-5 max-w-3xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] text-phos md:text-[52px]">
        Compliance is where the compute sits.
      </h2>
      <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ghost">
        A model that never leaves the building cannot leak. CommandCore puts the compute, the
        data, and the audit trail inside your walls, and leaves them there.
      </p>
      <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {governance.map((g) => (
          <div key={g.title} className="border-t border-white/20 pt-6">
            <p className="font-display text-[20px] tracking-[-0.01em] text-phos">{g.title}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ghost">{g.desc}</p>
          </div>
        ))}
      </div>
    </Section>

    {/* Where it runs: same block as Home */}
    <Section border margin eyebrow="Deployment">
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className="max-w-2xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] md:text-[46px]">
          Where it runs is your call.
        </h2>
        <p className="max-w-sm text-[15.5px] leading-relaxed text-ink-soft">
          Whichever you choose, everything above it runs the same.
        </p>
      </div>
      <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-3">
        {deployOptions.map((d) => (
          <div key={d.t} className="border-t border-ink/80 pt-7">
            <Illustration src={d.image} alt={`Illustration: ${d.t} deployment option`} />
            <div className="mt-6 flex items-center justify-between gap-4">
              <h3 className="font-display text-[22px] tracking-[-0.01em]">{d.t}</h3>
              {d.sovereign && (
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ember-deep">Max sovereignty</span>
              )}
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{d.d}</p>
            <ul className="mt-6">
              {d.li.map((l) => (
                <li key={l} className="border-b border-line py-2.5 text-sm text-ink-soft last:border-b-0">{l}</li>
              ))}
            </ul>
          </div>
        ))}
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
