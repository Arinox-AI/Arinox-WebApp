import { ChevronDown, ChevronRight } from 'lucide-react';

/* ─── Suite sections, shared by the suite pages ───────
   The ledger style: hairline rules, square corners, no floating
   card shadows — the interior reads like a spec sheet, not SaaS cards.
   ──────────────────────────────────────────────────────────── */

/** Flow connector: dashed drift on desktop, vertical rail on mobile. */
const FlowArrow = () => (
  <div aria-hidden className="flex items-center justify-center">
    <div className="hidden w-full items-center lg:flex">
      <svg className="flow-dash h-2 min-w-0 flex-1" viewBox="0 0 40 8" preserveAspectRatio="none">
        <line x1="0" y1="4" x2="40" y2="4" stroke="var(--color-line)" strokeWidth="1.4" strokeDasharray="4 10" />
      </svg>
      <ChevronRight size={14} strokeWidth={2.4} className="shrink-0 text-ember" />
    </div>
    <div className="flex flex-col items-center py-3 lg:hidden">
      <svg className="flow-dash h-7 w-2" viewBox="0 0 8 40" preserveAspectRatio="none">
        <line x1="4" y1="0" x2="4" y2="40" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="4 10" />
      </svg>
      <ChevronDown size={14} strokeWidth={2.4} className="shrink-0 text-ember" />
    </div>
  </div>
);

/** The suite as an index: numbered rows in two columns with the stage each
    one belongs to. Plain ruled list, no box. */
export function SystemsPanel({ suite }) {
  const { systems } = suite;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="eyebrow text-ember-deep">{systems.label}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">{systems.note}</span>
      </div>
      <ul className="mt-4 grid border-t border-ink/80 sm:grid-cols-2 sm:gap-x-12">
        {systems.items.map((s, i) => (
          <li
            key={s.n}
            className={`group grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-3 border-b border-line py-2.5 ${
              i === 1 ? 'sm:border-t sm:border-t-ink/80 sm:-mt-px' : ''
            }`}
          >
            <span className="font-mono text-[11px] text-ink-faint">{s.n}</span>
            <span className="font-display text-[17px] tracking-[-0.01em] transition-colors group-hover:text-ember-deep">{s.t}</span>
            <span className="text-right font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">{s.stage}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{systems.footer}</p>
    </div>
  );
}

/** The concrete read of "more to watch": the list itself, in the suite's
    own terms, on the dark ground. Plain ruled rows, no box. */
export function WatchListCard({ suite }) {
  const { gap } = suite;
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember">{gap.watch.label}</p>
      <ul className="mt-4 border-t border-white/25">
        {gap.watch.rows.map((r) => (
          <li key={r.t} className="grid grid-cols-[5.5rem_1fr] items-start gap-x-4 border-b border-white/10 py-3.5">
            <span className="pt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ghost/60">{r.t}</span>
            <span className="text-[14px] leading-relaxed text-ghost">{r.d}</span>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ghost">{gap.multipliedNote}</p>
    </div>
  );
}

/** The control plane as a live loop, read left to right, looped back.
    One ruled board — signals → agents → decisions → return rail. */
export function LoopBoard({ suite }) {
  const { cockpit } = suite;

  return (
    <div className="mt-12">
      <div className="grid lg:grid-cols-[1fr_56px_minmax(280px,330px)_56px_1fr]">
        {/* Signals in */}
        <div className="p-6 md:p-7">
          <p className="eyebrow text-ink-faint">Signals in</p>
          <ul className="mt-4 border-t border-ink/80">
            {cockpit.signalsIn.map((s) => (
              <li key={s.t} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-line py-3.5">
                <span className="font-display text-[18px] tracking-[-0.01em] transition-colors group-hover:text-ember-deep">{s.t}</span>
                <span className="text-right font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">{s.d}</span>
              </li>
            ))}
          </ul>
        </div>

        <FlowArrow />

        {/* The agents, the engine panel of the loop */}
        <div className="relative border-y border-line p-6 md:p-7 lg:border-x lg:border-y-0">
          <p className="eyebrow text-ember-deep">The agents</p>
          <ol className="mt-4 border-t border-ember/30">
            {cockpit.agents.map((a, i) => (
              <li key={a.t} className="grid grid-cols-[auto_1fr] items-start gap-x-3.5 border-b border-ember/20 py-4 last:border-b-0">
                <span className="num mt-1 font-mono text-[11px] text-ember-deep">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="font-display text-[18px] tracking-[-0.01em]">{a.t}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{a.d}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-5 border-l-2 border-ember pl-3.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-deep">{cockpit.approve}</p>
        </div>

        <FlowArrow />

        {/* Decisions out */}
        <div className="p-6 md:p-7">
          <p className="eyebrow text-ink-faint">Decisions out</p>
          <ul className="mt-4 border-t border-ink/80">
            {cockpit.decisionsOut.map((d) => (
              <li key={d.t} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-line py-3.5">
                <span className="font-display text-[18px] tracking-[-0.01em] transition-colors group-hover:text-ember-deep">{d.t}</span>
                <span className="text-right font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">{d.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Return rail: the decision feeds the next signal */}
      <p className="mt-6 border-t border-line pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
        <span className="text-ember-deep">The loop</span> · every action becomes the next signal
      </p>
    </div>
  );
}
