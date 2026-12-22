import { SceneFilm } from '../components/site/SceneFilm';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO, { faqJsonLd, serviceJsonLd } from '../components/ui/SEO';
import { Img } from '../components/ui/Img';
import { Section } from '../components/site/Section';
import { Label } from '../components/site/Layout';
import { Button } from '../components/site/Button';
import { PageField } from '../components/site/PageField';
import { CtaBand } from '../components/site/Shell';
import { PricingFaq } from '../components/pricing/PricingFaq';
import { GuideLinks } from '../components/site/GuideLinks';
import { infrastructure as data } from '../data/infrastructure';
import { infrastructureFaq } from '../data/faqs';

const URL = 'https://www.arinox.ai/infrastructure';
const TALK = '/get-started?start=message';
const PARTNER = '/get-started?intent=partnership';
const H2 = 'max-w-2xl font-display text-[2.125rem] leading-[1.08] tracking-[-0.02em] md:text-[2.875rem]';

const Infrastructure = () => (
  <>
    <SEO
      title="AI Infrastructure | Arinox AI"
      description="AI infrastructure, ready to run: hosting, committed GPUs for inferencing, capacity for model training and KOGO OS, bundled and set up by one team."
      canonical={URL}
      jsonLd={[faqJsonLd(infrastructureFaq.items, URL), serviceJsonLd({ name: data.name, description: data.lead, url: URL, serviceType: 'AI infrastructure' })]}
    />
    <div className="hm-dark">

    <section className="relative overflow-hidden border-b border-line px-7 pb-8 pt-10 md:pt-12">
      <PageField shape="hall" />
      <div className="relative mx-auto grid max-w-[68.5rem] items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <Label>Infrastructure</Label>
          <h1 className="mt-5 font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] md:text-[3.875rem]">
            {data.titleLead}
            <span className="italic text-ember">{data.titleAccent}</span>
          </h1>
          <p className="mt-6 max-w-[540px] text-lg leading-relaxed text-ink-soft">{data.lead}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button to={TALK} variant="ember">Talk to us</Button>
            <Button href="#infrastructure-partners" variant="ghost">For infrastructure partners</Button>
          </div>
        </div>
        <div className="pf-space" aria-hidden />
      </div>
    </section>

    <Section dense border={false}>
      <h2 className={H2}>What the infrastructure covers.</h2>
      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {data.scope.map((s) => (
          <article key={s.title} className="overflow-hidden rounded-2xl border border-line bg-paper-0">
            <SceneFilm name={s.scene} />
            <div className="p-6">
              <h3 className="font-display text-[1.4375rem] leading-tight tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{s.desc}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>

    <Section dense border={false}>
      <div className="one">
        <div className="one__head">
          <h2 className={H2}>{data.proposal.title}</h2>
          <p>{data.proposal.lead}</p>
        </div>
        <div className="one__stack"><PageField shape="stack" side="full" pause={false} /></div>
        <ol className="one__layers">
          {data.proposal.lines.map((l) => (
            <li key={l.item} data-ours={l.ours}>
              <h3>{l.item}</h3>
              <p>{l.does}</p>
              <p className="one__from"><span className="sr-only">Provided by: </span>{l.from}</p>
            </li>
          ))}
        </ol>
        <div className="one__total">
          <p><strong>{data.proposal.total}</strong> {data.proposal.totalNote}</p>
          <Button to={TALK} variant="ember">Talk to us</Button>
        </div>
      </div>
    </Section>

    <Section dense border={false}>
      <h2 className={H2}>{data.where.title}</h2>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {data.where.options.map((o) => (
          <article key={o.name} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-paper-0">
            <div className="infra-stage" data-photo={o.to ? true : undefined}>
              <Img src={o.art} alt={o.alt} loading="lazy" className="max-h-full w-auto max-w-full object-contain" />
            </div>
            <div className="flex-1 p-6">
              <h3 className="font-display text-[1.75rem] tracking-[-0.01em]">{o.name}</h3>
              <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">{o.desc}</p>
              {o.to && (
                <Link to={o.to} className="mt-4 inline-block text-[0.9375rem] text-ember-deep underline underline-offset-4">{o.cta}</Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>

    <Section dense id="infrastructure-partners" border className="scroll-mt-[72px]">
      <h2 className={H2}>{data.partners.title}</h2>
      <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-ink-soft">{data.partners.lead}</p>
      <ol className="mt-7 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {data.partners.steps.map((s, i) => (
          <li key={s.who} className="contents">
            {i > 0 && <ArrowRight aria-hidden size={28} className="rotate-90 self-center justify-self-center text-ember md:rotate-0" />}
            <div className={`rounded-2xl border p-7 ${i === 1 ? 'border-ember bg-tint' : 'border-ink/80 bg-paper-0'}`}>
              <p className="flex h-[30px] items-center font-display text-[1.875rem] leading-none tracking-[-0.02em]">
                {s.who === 'Arinox'
                  ? <Img src="/images/brand/logo-orange.avif" alt="Arinox" loading="lazy" className="h-[26px] w-auto" />
                  : s.who}
              </p>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-soft">{s.what}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-7">
        <Button to={PARTNER} variant="dark">
          Partner with us <ArrowUpRight size={14} strokeWidth={2.2} />
        </Button>
      </div>
    </Section>

    <Section dense border id="faq" className="scroll-mt-[72px]">
      <h2 className={H2}>{infrastructureFaq.title}</h2>
      <div className="mt-8 max-w-[860px]"><PricingFaq items={infrastructureFaq.items} /></div>
      <GuideLinks slugs={['air-gapped-vs-cloud-ai', 'what-is-sovereign-ai', 'what-is-kogo-os']} />
    </Section>
    </div>

    <CtaBand
      field="grid"
      title="Tell us what you want to run."
      offer="We will bring the infrastructure and the agentic OS together."
      primary={{ label: 'Talk to us', to: TALK }}
    />
  </>
);

export default Infrastructure;
