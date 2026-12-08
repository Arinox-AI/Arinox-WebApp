import {
  ArrowRight, BadgeCheck, BrainCircuit, Check, Cuboid, FileCheck2, FileSignature, Glasses,
  Handshake, HardHat, IndianRupee, MapPin, Megaphone, MonitorPlay, ShieldCheck,
} from 'lucide-react';

/* ─── Construction OS visuals ──────────────────────────────
   The film's own pictures, drawn for the page: six businesses, the golden
   thread, the five rules, the autonomy ladder and the six bold moves. Content lives in data/constructionSuite.js; nothing here is copy.
   Everything is visible at rest; hover states only. */

const ICONS = {
  ArrowRight, BadgeCheck, BrainCircuit, Check, Cuboid, FileCheck2, FileSignature, Glasses, Handshake, HardHat, IndianRupee, MapPin, Megaphone, MonitorPlay, ShieldCheck,
};
const Icon = ({ name, size = 20, className = '' }) => {
  const C = ICONS[name] || Check;
  return <C size={size} strokeWidth={1.8} className={className} aria-hidden />;
};

const IconTile = ({ name, dark = false }) => (
  <span
    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${
      dark ? 'border-ember/50 bg-ember/10 text-ember' : 'border-ember/35 bg-ember/10 text-ember-deep'
    }`}
  >
    <Icon name={name} />
  </span>
);

/** Six businesses in one project, joined by one chain. */
export function SixBusinesses({ suite }) {
  const { systems } = suite;
  return (
    <div className="overflow-hidden border border-line bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-5 py-3.5">
        <span className="eyebrow text-ember-deep">{systems.label}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">{systems.note}</span>
      </div>
      <ol className="grid sm:grid-cols-2 lg:grid-cols-6">
        {systems.items.map((s) => (
          <li
            key={s.n}
            className="group relative border-b border-line p-6 transition-colors hover:bg-paper-2/50 sm:border-r lg:border-b-0 lg:[&:nth-child(6)]:border-r-0"
          >
            <div className="flex items-center justify-between">
              <IconTile name={s.icon} />
              <span className="num font-mono text-[11px] text-ink-faint">{s.n}</span>
            </div>
            <h3 className="mt-5 font-display text-[24px] leading-none tracking-[-0.015em]">{s.t}</h3>
            <p className="mt-2 font-mono text-[11px] uppercase leading-snug tracking-[0.08em] text-ink-faint">{s.stage}</p>
            <ArrowRight
              size={14}
              strokeWidth={2.4}
              aria-hidden
              className="absolute -right-[7px] top-[2.35rem] z-10 hidden bg-white text-ember lg:block group-last:hidden"
            />
          </li>
        ))}
      </ol>
      <div className="flex items-center gap-3 border-t border-line bg-paper-2/60 px-5 py-3">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ember" aria-hidden />
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-deep">{systems.footer}</span>
      </div>
    </div>
  );
}

/** The golden thread: ten links, two rows of five. The three links where AI
    verification sits (obligation, site evidence, bank reconciled) glow. */
const AI_LINKS = new Set([3, 5, 9]);

export function GoldenThread({ thread }) {
  return (
    <div>
      <ol className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-7 sm:gap-y-6 lg:grid-cols-5">
        {thread.nodes.map((n, i) => {
          const ai = AI_LINKS.has(i);
          return (
            <li
              key={n}
              className={`relative flex min-h-[104px] flex-col justify-between border p-4 ${
                ai ? 'border-ember bg-ember/[0.07]' : 'border-line bg-white'
              }`}
            >
              <span className="flex items-center justify-between">
                <span className={`num font-mono text-[12px] ${ai ? 'text-ember-deep' : 'text-ink-faint'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {ai && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ember-deep">
                    <BadgeCheck size={12} strokeWidth={2.2} aria-hidden /> AI verifies
                  </span>
                )}
              </span>
              <span className="mt-3 font-display text-[20px] leading-[1.15] tracking-[-0.01em]">{n}</span>
              {i % 5 !== 4 && (
                <ArrowRight
                  size={14}
                  strokeWidth={2.4}
                  aria-hidden
                  className="absolute -right-[19px] top-1/2 hidden -translate-y-1/2 text-ember lg:block"
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Five rules as five tiles. */
export function RuleTiles({ thread }) {
  return (
    <div>
      <p className="eyebrow text-ink-faint">{thread.rulesLabel}</p>
      <ol className="mt-4 grid border border-line bg-white sm:grid-cols-2 lg:grid-cols-5">
        {thread.rules.map((r, i) => (
          <li key={r} className="border-b border-line p-5 sm:border-r lg:border-b-0 lg:last:border-r-0">
            <span className="num font-display text-[40px] italic leading-none text-ember">{i + 1}</span>
            <p className="mt-3 font-display text-[19px] leading-snug tracking-[-0.01em]">{r}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The autonomy ladder: how much of each step the AI does alone. */
export function AutonomyLadder({ control }) {
  return (
    <div>
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ghost/70">
        <span>AI acts alone</span>
        <span>People decide</span>
      </div>
      <ol className="mt-3 grid gap-4 md:grid-cols-4">
        {control.levels.map((lv, i) => (
          <li key={lv.l} className="border border-white/15 bg-white/[0.03] p-5">
            <div className="flex gap-1" aria-hidden>
              {[0, 1, 2, 3].map((k) => (
                <span key={k} className={`h-1.5 flex-1 ${k < 4 - i ? 'bg-ember' : 'bg-white/20'}`} />
              ))}
            </div>
            <span className="num mt-5 block font-mono text-[13px] text-ember">{lv.l}</span>
            <h3 className="mt-1.5 font-display text-[24px] leading-tight tracking-[-0.01em] text-phos">{lv.t}</h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ghost">{lv.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Six bold moves. */
export function BeyondGrid({ beyond }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {beyond.items.map((it) => (
        <li key={it.n} className="group border border-line bg-white p-6 transition-colors hover:border-ember/50">
          <div className="flex items-center justify-between">
            <IconTile name={it.icon} />
            <span className="num font-mono text-[12px] text-ink-faint">{it.n}</span>
          </div>
          <h3 className="mt-5 font-display text-[23px] leading-tight tracking-[-0.015em]">{it.t}</h3>
          <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft">{it.d}</p>
        </li>
      ))}
    </ol>
  );
}
