import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEO, { faqJsonLd } from '../components/ui/SEO'
import { EnterpriseField, FieldBox } from '../components/site/EnterpriseField'
import { LogoRow } from '../components/site/LogoRow'
import { ResultCards } from '../components/site/ResultCards'
import { PricingFaq } from '../components/pricing/PricingFaq'
import { BundlePanel } from '../components/site/BundlePanel'
import { CustomerVoices } from '../components/site/CustomerVoices'
import { testimonials } from '../data/testimonials'
import { softwareGroup } from '../data/compliance'
import { startHere } from '../data/inquiries'
import { deployOptions, home } from '../data/site'
import { powerUseCases, businessApps, kogoHome } from '../data/commandcore'

/* Explicit w/h per logo (equal ~4,200px² footprint, max 150×44) so wide
   wordmarks don't dwarf square marks and vice versa. */
const trustedLogos = [
  { src: '/images/logos/dark/ibm.webp', alt: 'IBM', w: 106, h: 40 },
  { src: '/images/logos/dark/hpe.webp', alt: 'HPE', w: 100, h: 42 },
  { src: '/images/logos/dark/hcltech.webp', alt: 'HCL Tech', w: 150, h: 27 },
  { src: '/images/logos/dark/hitachi.webp', alt: 'Hitachi Systems', w: 150, h: 23 },
  { src: '/images/logos/dark/coforge.webp', alt: 'Coforge', w: 138, h: 30 },
  { src: '/images/logos/dark/minera.webp', alt: 'Minera Steel and Power', w: 119, h: 35 },
  { src: '/images/logos/dark/blackberrys.webp', alt: 'Blackberrys', w: 150, h: 19 },
  { src: '/images/logos/dark/lsdigital.webp', alt: 'LS Digital', w: 52, h: 44 },
  { src: '/images/logos/dark/hul.webp', alt: 'Hindustan Unilever', w: 112, h: 37 },
  { src: '/images/logos/dark/centuryply.webp', alt: 'Century Ply', w: 97, h: 43 },
  { src: '/images/logos/dark/innocean.webp', alt: 'Innocean', w: 150, h: 22 },
  { src: '/images/logos/dark/celkon.webp', alt: 'Celkon Mobile', w: 148, h: 29 },
  { src: '/images/logos/dark/nikom.webp', alt: 'Nikom', w: 124, h: 34 },
  { src: '/images/logos/dark/langoor.webp', alt: 'Langoor', w: 150, h: 15 },
  { src: '/images/logos/dark/indian-army.webp', alt: 'Indian Army', w: 58, h: 44 },
  { src: '/images/logos/dark/sunmobility.webp', alt: 'Sun Mobility', w: 113, h: 37 },
  { src: '/images/logos/dark/kosmoderma.webp', alt: 'Kosmoderma Clinics', w: 150, h: 27 },
  { src: '/images/logos/dark/informage.webp', alt: 'Informage', w: 133, h: 31 },
]

const Home = () => (
  <div className="hm" data-no-reveal>
    <SEO
      title="Arinox AI"
      socialTitle="Arinox AI | Sovereign AI Infrastructure Company"
      description="Arinox is an AI infrastructure company. We deliver solutions, models and infrastructure as one system, deployed in the cloud or on your premises."
      canonical="https://www.arinox.ai/"
      jsonLd={faqJsonLd(home.faq.items, 'https://www.arinox.ai/')}
    />
    <EnterpriseField />

    <section className="hm-open">
      <FieldBox shape="city" bleed />
      <h1>We make your enterprise AI native.</h1>
      <p>
        Arinox is an AI infrastructure company. We deliver the solutions, models and
        infrastructure as one system, deployed in the cloud or on your premises.
      </p>
      <div className="hm-open__go">
        <Link className="hm-btn hm-btn--ember" to="/contact">Book a call</Link>
        <Link className="hm-link" to="/case-studies">Explore case studies</Link>
      </div>
    </section>

    {/* The appliance's hardware marks are on /commandcore. */}
    <section className="hm-trust">
      <h2>Trusted by leaders</h2>
      <LogoRow logos={trustedLogos} />
    </section>

    <section className="hm-screen hm-split hm-split--flip">
      <FieldBox shape="gates" />
      <div>
        <h2>{home.problem.title}</h2>
        <p className="hm-lead">{home.problem.lead}</p>
        <div className="hm-asks">
          {home.problem.rows.map((r) => (
            <div key={r.who} data-problem-row>
              <p className="hm-asks__who">{r.who}</p>
              <p className="hm-asks__q">{'“'}{r.objection}{'”'}</p>
              <p>{r.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="hm-screen hm-in">
      <div className="hm-head">
        <h2>{home.method.title}</h2>
        <p className="hm-lead">{home.method.note}</p>
      </div>
      <FieldBox shape="moves" className="fx--band" />
      <ol className="hm-three">
        {home.method.steps.map((m, i) => (
          <li key={m.n}>
            <FieldBox shape={`moves:${i}`} className="fx--one" />
            <h3>{m.t}</h3>
            <p>{m.d}</p>
            <p className="hm-strong">{m.tag}</p>
          </li>
        ))}
      </ol>
    </section>

    <section className="hm-bundle">
      <div className="hm-in">
        <div className="hm-head">
          <h2>Solutions, AI and infrastructure, in one bundle.</h2>
          <p className="hm-lead">
            From agentic automation and voice AI to on-premises compute and real-time decision
            intelligence. Every system you already run stays in its home.{' '}
            <span className="whitespace-nowrap">No rip-and-replace.</span> It all runs inside your perimeter.
          </p>
        </div>
        <BundlePanel />
        <div className="hm-links">
          <Link className="hm-link" to="/industries">See all products</Link>
          <Link className="hm-link" to="/commandcore">Explore CommandCore</Link>
        </div>
      </div>
    </section>

    {/* KOGO in brief; full detail on /commandcore#kogo */}
    <section className="hm-screen hm-split">
      <div>
        <h2>{kogoHome.title}</h2>
        <p className="hm-kogo">{kogoHome.name}</p>
        <p className="hm-lead">{kogoHome.lead}</p>
        <dl className="hm-figs">
          {kogoHome.stats.map((s) => (
            <div key={s.small}>
              <dt>{s.small}</dt>
              <dd>{s.big}</dd>
            </div>
          ))}
        </dl>
        <h3>{kogoHome.appsLabel}</h3>
        <ul className="hm-apps">{businessApps.map((a) => <li key={a.name}>{a.name}</li>)}</ul>
        <Link className="hm-link" to={kogoHome.link.to}>{kogoHome.link.label}</Link>
      </div>
      <FieldBox shape="works" />
    </section>

    <section className="hm-screen hm-in">
      <div className="hm-head">
        <h2>Where it runs is your call.</h2>
        <p className="hm-lead">Whichever you choose, everything above it runs the same.</p>
      </div>
      <FieldBox shape="places" className="fx--band" />
      <div className="hm-three">
        {deployOptions.map((d, i) => (
          <article key={d.t}>
            <FieldBox shape={`places:${i}`} className="fx--one" />
            <h3>{d.t}</h3>
            <p>{d.d}</p>
            <ul>
              {d.sovereign && <li>Max sovereignty</li>}
              {d.li.map((l) => <li key={l}>{l}</li>)}
            </ul>
            {d.link && <Link className="hm-link" to={d.link.to}>{d.link.label}</Link>}
          </article>
        ))}
      </div>
    </section>

    <section className="hm-screen hm-split hm-split--flip">
      <FieldBox shape="globe" />
      <div>
        <h2>Deployed where the constraints are hardest.</h2>
        <p className="hm-lead">Environments where AI has to pass the security review, not just the demo.</p>
        <div className="hm-rows">
          {powerUseCases.map((s) => (
            <div key={s.sector} className="hm-sector">
              <h3><Link to={s.to}>{s.sector}<ArrowRight size={18} strokeWidth={2} aria-hidden="true" /></Link></h3>
              <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="hm-screen hm-in">
      <div className="hm-head">
        <h2>{home.proof.title}</h2>
        <div>
          <p className="hm-lead">{home.proof.note}</p>
          <Link className="hm-link" to="/case-studies">{home.proof.button}</Link>
        </div>
      </div>
      <ResultCards />
    </section>

    <section className="hm-screen hm-in">
      <CustomerVoices items={testimonials} />
    </section>

    <section className="hm-screen hm-in hm-faq hm-dark">
      <h2>{home.faq.title}</h2>
      <PricingFaq items={home.faq.items} />
      <div className="hm-certs" id="certifications">
        <h2>Security and compliance</h2>
        <dl>
          {softwareGroup.items.map((it) => (
            <div key={it.k}>
              <dt>{it.k}</dt>
              <dd>{it.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    {/* The same city, every light on */}
    <section className="hm-close">
      <FieldBox shape="cityLit" />
      <div className="hm-in">
        <h2>{startHere.titleLead} {startHere.titleAccent}</h2>
        <p>{startHere.offer}</p>
        <Link className="hm-btn hm-btn--ember" to={startHere.primary.to}>{startHere.primary.label}</Link>
        <ul>{startHere.facts.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
    </section>
  </div>
)

export default Home
