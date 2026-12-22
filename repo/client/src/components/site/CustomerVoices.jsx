import { Img } from '../ui/Img'

/* Home: every quote at once, all in the same type. The logo names the company, so
   its name is written out only beside a person or when there is no logo. Renders
   nothing until approved quotes exist in data/testimonials.js. */
export function CustomerVoices({ items }) {
  if (!items?.length) return null
  return (
    <div className="cv">
      <h2>What customers and partners say</h2>
      <div className="cv-grid">
        {items.map((t) => (
          <figure key={t.company}>
            <blockquote>“{t.quote}”</blockquote>
            <figcaption>
              {t.logo && <Img src={t.logo.src} alt={t.company} loading="lazy" style={{ width: t.logo.w, height: t.logo.h }} />}
              {(t.name || !t.logo) && <span>{[t.name, t.role, !t.logo && t.company].filter(Boolean).join(', ')}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
