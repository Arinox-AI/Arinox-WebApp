import { BadgeCheck } from 'lucide-react'

/**
 * Certifications as one slim row: a label on the left, small pills on the
 * right, each with the mark and its exact designation (data/compliance.js).
 * Plain text in a list, so crawlers and answer engines read every mark.
 */
export function ComplianceBadges({ label, items, className = '' }) {
  return (
    <div className={`grid gap-4 border-y border-line py-7 md:grid-cols-[230px_1fr] md:items-center md:gap-10 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink-faint">
          <BadgeCheck size={17} strokeWidth={1.75} aria-hidden />
        </span>
        <h2 className="eyebrow text-ink">{label}</h2>
      </div>
      <ul className="flex flex-wrap gap-2" aria-label={label}>
        {items.map((it) => (
          <li
            key={it.k}
            className="inline-flex items-baseline gap-2 rounded-full border border-line bg-white px-3.5 py-1.5"
          >
            <span className="font-mono text-[0.71875rem] tracking-[0.02em] text-ink">{it.k}</span>
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">{it.v}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
