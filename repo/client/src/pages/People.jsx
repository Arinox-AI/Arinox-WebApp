import { Img } from '../components/ui/Img'
import SEO from '../components/ui/SEO'
import { PageField } from '../components/site/PageField'
import { CtaBand } from '../components/site/Shell'
import { team, advisors, gallery, people } from '../data/site'
import { img } from '../data/images'
import { imageSize } from '../lib/imageSize'

/* The first portrait is the likely largest paint, so it is fetched first. */
function Portrait({ p, first = false, lazy = false }) {
  return (
    <Img
      src={p.photo}
      alt={p.name}
      {...imageSize(p.photo)}
      loading={lazy ? 'lazy' : undefined}
      {...(first ? { fetchpriority: 'high' } : {})}
      data-crop={p.photo.includes('chytra') || undefined}
    />
  )
}

/* Person schema from the team/advisor data maps. Leadership work for Arinox;
   advisors are linked by `memberOf` only, since they are not employees. */
const personNode = (p, employee) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: p.name,
  jobTitle: p.role,
  image: `https://www.arinox.ai${p.photo}`,
  url: 'https://www.arinox.ai/people',
  [employee ? 'worksFor' : 'memberOf']: { '@id': 'https://www.arinox.ai/#organization' },
})

const People = () => (
  <>
    <SEO
      title="People | Arinox AI"
      description="Meet the leadership team and advisors behind Arinox AI, the Bengaluru-based AI infrastructure company."
      canonical="https://www.arinox.ai/people"
      jsonLd={[...team.map((p) => personNode(p, true)), ...advisors.map((p) => personNode(p, false))]}
    />
    <div className="hm-dark">

    <section className="ppl-open">
      <PageField shape="people" />
      <div>
        <h1>{people.title}</h1>
        <p>{people.intro}</p>
      </div>
    </section>

    <section className="ppl-in">
      <h2>{people.leadershipLabel}</h2>
      <div className="ppl-lead">
        {team.map((p, i) => (
          <article key={p.name}>
            <div className="ppl-photo"><Portrait p={p} first={i === 0} /></div>
            <h3>{p.name}</h3>
            <p className="ppl-role">{p.role}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="ppl-in ppl-bench">
      <h2>{people.advisorsLabel}</h2>
      <div>
        {advisors.map((p) => (
          <article key={p.name}>
            <div className="ppl-photo"><Portrait p={p} lazy /></div>
            <div>
              <h3>{p.name}</h3>
              <p className="ppl-role">{p.role}</p>
            </div>
          </article>
        ))}
      </div>
    </section>

    <section className="ppl-in">
      <h2>{people.galleryTitle}</h2>
      <div className="ppl-rooms">
        {gallery.map((g) => (
          <figure key={g.photo}>
            <img src={img(g.photo)} alt={`${g.event}: ${g.caption}`} {...imageSize(img(g.photo))} loading="lazy" />
            <figcaption>
              <span>{g.event}</span>
              <span>{g.caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
    </div>

    <CtaBand
      title={people.ctaTitle}
      offer={people.ctaOffer}
      primary={{ label: 'Join us', to: '/careers' }}
      quiet
    />
  </>
)

export default People
