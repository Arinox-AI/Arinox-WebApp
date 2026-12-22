import { Link } from 'react-router-dom'
import { SceneFilm } from './SceneFilm'
import { home } from '../../data/site'
import { caseIndex } from '../../data/caseStudies'

/* Three case stories: a scene of the work, what changed in a sentence, then the
   published figures, read from the case data. */
const cases = home.proof.cases
  .map((p) => {
    const entry = caseIndex.find((e) => e.slug === p.slug)
    const facts = entry?.useCase.metrics.filter((m) => m.basis === 'published') || []
    return facts.length ? { ...p, facts } : null
  })
  .filter(Boolean)

export function ResultCards() {
  return (
    <div className="rc">
      {cases.map((c) => (
        <article key={c.slug}>
          <SceneFilm name={c.scene} />
          <div className="rc-say">
            <p>{c.sector}</p>
            <h3>{c.headline}</h3>
            <p>{c.line}</p>
            <dl>{c.facts.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
            <Link className="hm-link" to={`/case-studies/${c.slug}`}>
              {home.proof.linkLabel}<span className="sr-only">: {c.headline}</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}
