import { Link } from 'react-router-dom'
import { ArrowLeft, FileDown } from 'lucide-react'
import { inquiries } from '../../data/inquiries'
import { PauseMotion } from './PageField'
import { SceneFilm } from './SceneFilm'
import { VideoEmbed } from './VideoEmbed'

/* The opening of every operating system page: what it is on the left, its 3D
   scene running off the right edge. Pages with a film show it straight after,
   full width. `lead` and `accent` are the two parts of the name. */
export function SuiteHero({ suite, scene, lead, accent, book = '/get-started?start=book' }) {
  const { film, request } = suite
  return (
    <>
      <section className="suite-open">
        <div className="suite-open__scene"><SceneFilm name={scene} /></div>
        <PauseMotion className="pf-pause" />
        <div className="suite-open__text">
          <Link to="/industries" className="suite-open__back">
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            All products
          </Link>
          <p className="suite-open__kind">{suite.overline}</p>
          <h1>{lead}{accent}</h1>
          <p className="suite-open__tag">{suite.tagline}</p>
          <p className="suite-open__lead">{suite.lead}</p>
          <div className="suite-open__acts">
            <Link className="hm-btn hm-btn--ember" to={inquiries.deckHref(request.asset)}>
              <FileDown size={17} strokeWidth={2} aria-hidden="true" />
              {request.ctaButton}
            </Link>
            <Link className="hm-link" to={book}>Book a call</Link>
          </div>
        </div>
      </section>
      {film && (
        <section className="suite-film">
          <VideoEmbed id={film.youtubeId} title={film.videoTitle} poster={film.poster} duration={film.duration} />
        </section>
      )}
    </>
  )
}
