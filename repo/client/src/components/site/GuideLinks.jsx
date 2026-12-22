import { Link } from 'react-router-dom'
import { guides } from '../../data/guides'

/* "Read more" links from a page to the articles that explain its subject */
export const GuideLinks = ({ slugs }) => (
  <div className="guides">
    <h3>Read more</h3>
    <ul>
      {slugs.map((slug) => (
        <li key={slug}><Link className="hm-link" to={`/blog/${slug}`}>{guides[slug]}</Link></li>
      ))}
    </ul>
  </div>
)
