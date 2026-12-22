/* ─── Construction OS visuals ──────────────────────────────
   Quiet, typographic, one idea per screen. No icon cards, no boxed cell
   grids: the six businesses are a sentence, the thread is a rail, the
   ladder is a scale, the moves are a ruled list. Site fonts, colours and
   hairlines throughout. Content lives in data/constructionSuite.js. */

/** Six businesses in one project, set as one sentence. The rule under it
    draws itself once on load: the page's single moving moment. */
export function SixBusinesses({ suite }) {
  const { systems } = suite;
  return (
    <div>
      <p className="eyebrow text-ember-deep">{systems.label}</p>
      <ol className="mt-5 flex flex-wrap gap-x-9 gap-y-1 font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] md:text-[4rem]">
        {systems.items.map((s) => (
          <li key={s.n}>
            {s.t}
            <span className="text-ember">.</span>
          </li>
        ))}
      </ol>
      <span aria-hidden className="draw-line mt-8 block h-px bg-ember" />
      <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-soft">{systems.footer}</p>
    </div>
  );
}

/** The golden thread as one rail: ten links, three of them (obligation,
    site evidence, bank reconciled) where AI verification sits. */
const AI_LINKS = new Set([3, 5, 9]);

export function ThreadRail({ thread }) {
  return (
    /* The rail sits beside the list, not inside it: an <ol> may only hold <li>. */
    <div className="relative">
      <span aria-hidden className="absolute left-0 right-0 top-[9px] hidden h-px bg-line lg:block" />
      <ol className="relative ml-1.5 border-l border-line pl-7 lg:ml-0 lg:grid lg:grid-cols-10 lg:border-l-0 lg:pl-0">
        {thread.nodes.map((n, i) => {
          const ai = AI_LINKS.has(i);
          return (
            <li key={n} className="relative pb-7 last:pb-0 lg:pb-0 lg:pr-3">
              <span
                aria-hidden
                className={`absolute -left-[37px] top-0.5 z-10 h-[15px] w-[15px] rounded-full border-2 lg:static lg:mb-4 lg:block ${
                  ai ? 'border-ember bg-ember' : 'border-ink/35 bg-paper'
                }`}
              />
              <span className="num block font-mono text-[0.6875rem] text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-1 block font-display text-[1.0625rem] leading-snug tracking-[-0.01em]">{n}</span>
              {ai && <span className="mt-1.5 block font-mono text-[0.65625rem] uppercase tracking-[0.1em] text-ember-deep">AI verifies</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The five rules, as a plain line of text. */
export function RuleList({ thread }) {
  return (
    <div>
      <p className="eyebrow text-ink-faint">{thread.rulesLabel}</p>
      <ul className="mt-4 flex flex-wrap gap-x-9 gap-y-2.5 border-t border-ink/80 pt-4">
        {thread.rules.map((r, i) => (
          <li key={r} className="flex items-baseline gap-2.5 text-[1rem] text-ink">
            <span className="num font-mono text-[0.6875rem] text-ember-deep">{i + 1}</span>
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The autonomy ladder as a scale, on the dark ground: the bar is how much
    of each step the AI does alone. */
export function LadderRail({ control }) {
  return (
    <div>
      <div className="flex items-center justify-between font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ghost">
        <span>AI acts alone</span>
        <span>People decide</span>
      </div>
      <ol className="mt-4 grid gap-10 md:grid-cols-4 md:gap-8">
        {control.levels.map((lv, i) => (
          <li key={lv.l}>
            <div className="h-[3px] bg-white/15" aria-hidden>
              <div className="h-full bg-ember" style={{ width: `${(4 - i) * 25}%` }} />
            </div>
            <span className="num mt-5 block font-mono text-[0.75rem] text-ember">{lv.l}</span>
            <h3 className="mt-1.5 font-display text-[1.375rem] leading-snug tracking-[-0.01em] text-phos">{lv.t}</h3>
            <p className="mt-2 max-w-[17rem] text-[0.875rem] leading-relaxed text-ghost">{lv.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Six bold moves, a ruled two-column list. */
export function MoveList({ beyond }) {
  return (
    <ol className="grid md:grid-cols-2 md:gap-x-16">
      {beyond.items.map((it) => (
        <li key={it.n} className="grid grid-cols-[2.25rem_1fr] items-baseline border-t border-line py-5 first:border-t-ink/80 md:[&:nth-child(2)]:border-t-ink/80">
          <span className="font-mono text-[0.6875rem] text-ink-faint">{it.n}</span>
          <div>
            <h3 className="font-display text-[1.375rem] tracking-[-0.01em]">{it.t}</h3>
            <p className="mt-1.5 text-[0.875rem] leading-relaxed text-ink-soft">{it.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
