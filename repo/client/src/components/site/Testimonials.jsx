import { Section } from './Section'

/* The familiar pattern: a centred heading over a row of equal testimonial
   cards (quote mark, quote, customer logo at the foot). Renders nothing until
   real, approved quotes exist in data/testimonials.js. */
export function Testimonials({ items }) {
  if (!items?.length) return null
  return (
    <Section border title="What our customers say" centered>
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((t) => (
          <figure key={t.company} className="card-light flex flex-col p-8">
            <span className="font-display text-[4rem] leading-[0.6] text-ember" aria-hidden>“</span>
            <blockquote className="mt-4 flex-1 text-[1.03125rem] leading-[1.65] text-ink">{t.quote}</blockquote>
            <figcaption className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
              <span className="min-w-0">
                {(t.name || t.role) && (
                  <span className="block text-[0.875rem] font-medium">{[t.name, t.role].filter(Boolean).join(', ')}</span>
                )}
                <span className="block font-mono text-[0.71875rem] uppercase tracking-[0.1em] text-ink-faint">{t.company}</span>
              </span>
              {t.logo && (
                <img
                  src={t.logo.src}
                  alt=""
                  width={t.logo.w}
                  height={t.logo.h}
                  loading="lazy"
                  style={{ width: Math.min(t.logo.w, 96), height: 'auto' }}
                  className="shrink-0 object-contain opacity-70 grayscale"
                />
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  )
}
