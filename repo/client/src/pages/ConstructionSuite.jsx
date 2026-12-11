import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileDown } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { Label } from '../components/site/Layout';
import { Section } from '../components/site/Section';
import { HalftoneBackground } from '../components/site/HalftoneBackground';
import { inquiries } from '../data/inquiries';
import { Button } from '../components/site/Button';
import { VideoEmbed } from '../components/site/VideoEmbed';
import { IndexStrip } from '../components/site/IndexStrip';
import { WatchListCard } from '../components/site/SuiteSections';
import {
  SixBusinesses, ThreadRail, RuleList, LadderRail, MoveList,
} from '../components/site/ConstructionVisuals';
import { constructionSuite } from '../data/constructionSuite';

/* Construction OS — brief page, kept short: the deck carries the detail.
   hero → six businesses → where projects leak (dark) → the golden thread →
   control (dark) → six bold moves → the deck. Follows the film's order. */

const ConstructionSuite = () => (
  <>
    <SEO
      title="Construction OS | One chain from land to the bank entry | Arinox AI"
      description="Every project is six businesses in one: land, contracts, approvals, sales, site work and money. Construction OS, powered by KOGO, links them in one chain from land to the bank entry. AI agents run the routine; people handle the exceptions. Request the deck by email."
      canonical="https://www.arinox.ai/industries/construction"
    />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-line px-7 pb-10 pt-16 md:pt-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-70" aria-hidden>
        <HalftoneBackground dotSize={4} spacing={20} dotColor="#ff6301" opacity={0.35} gradient={{ type: 'linear', angle: 90 }} />
      </div>
      <div className="relative mx-auto max-w-[68.5rem]">
        <Link
          to="/industries"
          className="-my-3 inline-flex items-center gap-2 py-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint transition-colors hover:text-ink"
        >
          <ArrowLeft size={13} strokeWidth={2.2} />
          All products
        </Link>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <div>
            <Label>{constructionSuite.overline}</Label>
            <h1 className="mt-5 max-w-3xl font-display text-[40px] leading-[1.06] tracking-[-0.025em] md:text-[62px]">
              {constructionSuite.hero.h1Lead}{' '}
              <span className="italic text-ember">{constructionSuite.hero.h1Accent}</span>
            </h1>
            <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.16em] text-ink-soft">{constructionSuite.tagline}</p>
            <p className="mt-6 max-w-[560px] text-lg leading-relaxed text-ink-soft">{constructionSuite.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button to={inquiries.deckHref(constructionSuite.request.asset)} variant="ember">
                <FileDown size={16} strokeWidth={2.2} />
                {constructionSuite.request.ctaButton}
              </Button>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border-b border-line pb-1 font-mono text-[12px] uppercase tracking-[0.08em] text-ink transition-colors hover:border-ink"
              >
                Book a call
                <ArrowRight size={14} strokeWidth={2.2} />
              </Link>
            </div>
          </div>

          {/* The film is the hero visual: one place to watch, above the fold */}
          <div className="relative mx-auto w-full max-w-[560px]">
            <VideoEmbed
              id={constructionSuite.film.youtubeId}
              title={constructionSuite.film.videoTitle}
              poster={constructionSuite.film.poster}
            />
          </div>
        </div>
      </div>
    </section>

    {/* On-page index, the reading path in three moves */}
    <IndexStrip
      items={[
        { n: '01', label: constructionSuite.gap.label, href: '#changed' },
        { n: '02', label: constructionSuite.thread.label, href: '#thread' },
        { n: '03', label: constructionSuite.control.label, href: '#control' },
        { n: '04', label: constructionSuite.request.label, href: '#deck' },
      ]}
    />

    {/* The capabilities ledger */}
    <Section id="systems" border={false} dense>
      <SixBusinesses suite={constructionSuite} />
    </Section>

    {/* What changed — the statement, and the watch list it produces */}
    <Section id="changed" dark border={false} dense className="relative overflow-hidden">
      {/* backdrop: ember glow + faint grid, the depth layer under the text */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_15%_0%,rgba(255,99,1,0.14),transparent_70%)]" />
        <div
          className="absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_85%_65%_at_50%_0%,black_25%,transparent_80%)]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
      </div>

      <div className="relative">
        <div className="max-w-4xl">
          <Label dark>{constructionSuite.gap.label}</Label>
          <h2 className="mt-6 font-display text-[34px] leading-[1.05] tracking-[-0.02em] text-phos md:text-[52px]">
            {constructionSuite.gap.titleLead}{' '}
            <span className="italic text-ember">{constructionSuite.gap.titleAccent}</span>{' '}
            {constructionSuite.gap.titleRest}
          </h2>
          <p className="mt-7 max-w-2xl text-[17px] leading-relaxed text-ghost md:text-[19px]">
            {constructionSuite.gap.note}
          </p>
        </div>

        {/* the watch list, as it stands on most projects today */}
        <div className="mt-10 max-w-3xl">
          <WatchListCard suite={constructionSuite} />
        </div>

      </div>
    </Section>

    {/* The golden thread, the five rules, the agents — then one slab, one event */}
    <Section id="thread" border dense>
      <Label>{constructionSuite.thread.label}</Label>
      <h2 className="mt-5 max-w-3xl font-display text-[30px] leading-[1.08] tracking-[-0.02em] md:text-[40px]">
        {constructionSuite.thread.titleLead}{' '}
        <span className="italic text-ember">{constructionSuite.thread.titleAccent}</span>
      </h2>
      <div className="mt-10">
        <ThreadRail thread={constructionSuite.thread} />
      </div>
      <div className="mt-14">
        <RuleList thread={constructionSuite.thread} />
      </div>
      <p className="mt-8 flex items-center gap-4 border-t border-line pt-5 text-[15.5px] leading-relaxed text-ink-soft">
        <span className="num font-display text-[44px] leading-none text-ember">{constructionSuite.thread.agentsCount}</span>
        {constructionSuite.thread.agentsLine}
      </p>
    </Section>

    {/* Control by design — the autonomy ladder */}
    <Section id="control" dark border={false} dense>
      <div className="max-w-4xl">
        <Label dark>{constructionSuite.control.label}</Label>
        <h2 className="mt-6 font-display text-[34px] leading-[1.05] tracking-[-0.02em] text-phos md:text-[52px]">
          {constructionSuite.control.titleLead}{' '}
          <span className="italic text-ember">{constructionSuite.control.titleAccent}</span>
        </h2>
      </div>
      <div className="mt-10">
        <LadderRail control={constructionSuite.control} />
      </div>
      <div className="mt-8 flex items-start gap-3 border-t border-white/15 pt-5">
        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ember" aria-hidden />
        <p className="max-w-3xl text-[15.5px] leading-relaxed text-phos">{constructionSuite.control.rule}</p>
      </div>
    </Section>

    {/* Beyond automation — six bold moves */}
    <Section id="beyond" border dense>
      <Label>{constructionSuite.beyond.label}</Label>
      <h2 className="mt-5 max-w-3xl font-display text-[30px] leading-[1.08] tracking-[-0.02em] md:text-[40px]">
        {constructionSuite.beyond.titleLead}{' '}
        <span className="italic text-ember">{constructionSuite.beyond.titleAccent}</span>
      </h2>
      <div className="mt-10">
        <MoveList beyond={constructionSuite.beyond} />
      </div>
    </Section>

    {/* The deck */}
    <Section border dense>
      <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <Label>{constructionSuite.request.label}</Label>
          <h2 className="mt-5 max-w-md font-display text-[30px] leading-tight tracking-[-0.01em] md:text-[40px]">
            {constructionSuite.request.title}
          </h2>
          <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-ink-soft">{constructionSuite.request.note}</p>

          <div className="relative mt-10 max-w-md">
            <div className="relative flex items-center gap-5 rounded-xl border border-line bg-white p-5 shadow-[0_20px_50px_-38px_rgba(11,11,13,0.6)]">
              <div aria-hidden className="flex h-16 w-[5.75rem] shrink-0 flex-col justify-between rounded-md bg-ink p-2.5">
                <span className="font-mono text-[6.5px] uppercase tracking-[0.16em] text-ember">Construction OS</span>
                <span className="block h-px w-6 bg-ember/80" />
                <span className="font-mono text-[6px] uppercase tracking-[0.16em] text-white/75">The deck</span>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-deep">Construction OS</p>
                <p className="mt-1 font-display text-[19px] tracking-[-0.01em]">The deck</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
                  Straight to your inbox · .pdf
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="eyebrow text-ink-faint">What happens next</p>
            <div className="mt-4 border-t border-ink/80">
              {constructionSuite.request.autoReply.steps.map((s, i) => (
                <div key={s} className="group grid grid-cols-[auto_1fr] gap-x-4 border-b border-line py-3.5">
                  <span className="num pt-0.5 font-mono text-[12px] text-ember-deep">{i + 1}</span>
                  <span className="text-[14.5px] leading-relaxed text-ink-soft">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card-light p-8 md:p-10">
          <p className="eyebrow text-ink-faint">{inquiries.hubCard.eyebrow}</p>
          <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">{inquiries.hubCard.body}</p>
          <Button to={inquiries.deckHref(constructionSuite.request.asset)} variant="ember" className="mt-7 w-full sm:w-auto">
            <FileDown size={16} strokeWidth={2.2} />
            {constructionSuite.request.ctaButton}
          </Button>
          <p className="mt-4 text-[12.5px] leading-relaxed text-ink-faint">{inquiries.hubCard.foot}</p>
        </div>
      </div>
    </Section>
  </>
);

export default ConstructionSuite;
