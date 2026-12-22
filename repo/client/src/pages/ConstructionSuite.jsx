import { FileDown } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { Label } from '../components/site/Layout';
import { Section } from '../components/site/Section';
import { SuiteHero } from '../components/site/SuiteHero';
import { inquiries } from '../data/inquiries';
import { Button } from '../components/site/Button';
import { IndexStrip } from '../components/site/IndexStrip';
import { WatchListCard } from '../components/site/SuiteSections';
import { SixBusinesses, ThreadRail, RuleList, LadderRail, MoveList } from '../components/site/ConstructionVisuals';
import { constructionSuite } from '../data/constructionSuite';

/* Construction OS — brief page, kept short: the deck carries the detail.
   hero → six businesses → where projects leak (dark) → the golden thread →
   control (dark) → six bold moves → the deck. Follows the film's order. */

const ConstructionSuite = () => (
  <>
    <SEO
      title="Construction OS | Arinox AI"
      description="Construction OS links land, contracts, approvals, sales, site work and money in one chain. AI agents run the routine; people handle exceptions."
      canonical="https://www.arinox.ai/industries/construction"
    />
    <div className="hm-dark">

    <SuiteHero suite={constructionSuite} scene="construction" lead={`${constructionSuite.hero.h1Lead} `} accent={constructionSuite.hero.h1Accent} book="/contact" />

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
          <h2 className="mt-6 font-display text-[2.125rem] leading-[1.05] tracking-[-0.02em] text-phos md:text-[3.25rem]">
            {constructionSuite.gap.titleLead}{' '}
            <span className="italic text-ember">{constructionSuite.gap.titleAccent}</span>{' '}
            {constructionSuite.gap.titleRest}
          </h2>
          <p className="mt-7 max-w-2xl text-[1.0625rem] leading-relaxed text-ghost md:text-[1.1875rem]">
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
      <h2 className="mt-5 max-w-3xl font-display text-[1.875rem] leading-[1.08] tracking-[-0.02em] md:text-[2.5rem]">
        {constructionSuite.thread.titleLead}{' '}
        <span className="italic text-ember">{constructionSuite.thread.titleAccent}</span>
      </h2>
      <div className="mt-10">
        <ThreadRail thread={constructionSuite.thread} />
      </div>
      <div className="mt-14">
        <RuleList thread={constructionSuite.thread} />
      </div>
      <p className="mt-8 flex items-center gap-4 border-t border-line pt-5 text-[0.96875rem] leading-relaxed text-ink-soft">
        <span className="num font-display text-[2.75rem] leading-none text-ember">{constructionSuite.thread.agentsCount}</span>
        {constructionSuite.thread.agentsLine}
      </p>
    </Section>

    {/* Control by design — the autonomy ladder */}
    <Section id="control" dark border={false} dense>
      <div className="max-w-4xl">
        <Label dark>{constructionSuite.control.label}</Label>
        <h2 className="mt-6 font-display text-[2.125rem] leading-[1.05] tracking-[-0.02em] text-phos md:text-[3.25rem]">
          {constructionSuite.control.titleLead}{' '}
          <span className="italic text-ember">{constructionSuite.control.titleAccent}</span>
        </h2>
      </div>
      <div className="mt-10">
        <LadderRail control={constructionSuite.control} />
      </div>
      <div className="mt-8 flex items-start gap-3 border-t border-white/15 pt-5">
        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ember" aria-hidden />
        <p className="max-w-3xl text-[0.96875rem] leading-relaxed text-phos">{constructionSuite.control.rule}</p>
      </div>
    </Section>

    {/* Beyond automation — six bold moves */}
    <Section id="beyond" border dense>
      <Label>{constructionSuite.beyond.label}</Label>
      <h2 className="mt-5 max-w-3xl font-display text-[1.875rem] leading-[1.08] tracking-[-0.02em] md:text-[2.5rem]">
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
          <h2 className="mt-5 max-w-md font-display text-[1.875rem] leading-tight tracking-[-0.01em] md:text-[2.5rem]">
            {constructionSuite.request.title}
          </h2>
          <p className="mt-4 max-w-md text-[0.96875rem] leading-relaxed text-ink-soft">{constructionSuite.request.note}</p>

          <div className="relative mt-10 max-w-md">
            <div className="relative flex items-center gap-5 rounded-xl border border-line bg-white p-5 shadow-[0_20px_50px_-38px_rgba(11,11,13,0.6)]">
              <div aria-hidden className="flex h-16 w-[5.75rem] shrink-0 flex-col justify-between rounded-md bg-ink p-2.5">
                <span className="font-mono text-[0.40625rem] uppercase tracking-[0.16em] text-ember">Construction OS</span>
                <span className="block h-px w-6 bg-ember/80" />
                <span className="font-mono text-[0.375rem] uppercase tracking-[0.16em] text-white/75">The deck</span>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ember-deep">Construction OS</p>
                <p className="mt-1 font-display text-[1.1875rem] tracking-[-0.01em]">The deck</p>
                <p className="mt-1 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">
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
                  <span className="num pt-0.5 font-mono text-[0.75rem] text-ember-deep">{i + 1}</span>
                  <span className="text-[0.90625rem] leading-relaxed text-ink-soft">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card-light p-8 md:p-10">
          <p className="eyebrow text-ink-faint">{inquiries.hubCard.eyebrow}</p>
          <p className="mt-4 text-[0.96875rem] leading-relaxed text-ink-soft">{inquiries.hubCard.body}</p>
          <Button to={inquiries.deckHref(constructionSuite.request.asset)} variant="ember" className="mt-7 w-full sm:w-auto">
            <FileDown size={16} strokeWidth={2.2} />
            {constructionSuite.request.ctaButton}
          </Button>
          <p className="mt-4 text-[0.78125rem] leading-relaxed text-ink-faint">{inquiries.hubCard.foot}</p>
        </div>
      </div>
    </Section>
    </div>
  </>
);

export default ConstructionSuite;
