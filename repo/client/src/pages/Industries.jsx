import { Link } from 'react-router-dom';
import SEO, { faqJsonLd } from '../components/ui/SEO';
import { PageField } from '../components/site/PageField';
import { MachineRange, PanelCell } from '../components/site/PanelCell';
import { SceneFilm } from '../components/site/SceneFilm';
import { CtaBand } from '../components/site/Shell';
import { flagship, industriesMeta, products } from '../data/industries';
import { PricingFaq } from '../components/pricing/PricingFaq';
import { GuideLinks } from '../components/site/GuideLinks';
import { nav } from '../data/site';
import { productsFaq } from '../data/faqs';

/* ─── All products (hub) ─────────────────────────────────────
   One joined panel in the same order as the header's Products menu
   (single source: nav[0].group in data/site.js, matched to products by
   route `to`). CommandCore shows the real machines; every operating
   system has a looping 3D scene of the work it runs. Each cell says what
   goes in and what comes out; the product pages carry the depth. ─── */

const SCENE = {
  'kogo-os': 'kogo',
  'marketing-os': 'marketing',
  'fashion-lifestyle': 'fashion',
  'industrial-os': 'industrial',
  'construction-os': 'construction',
  'secure-os': 'secure',
  'digital-twin': 'twin',
};

/* Menu order -> hub rows (one flat list, no groups). Products absent from
   the menu are kept at the end so nothing disappears. */
const buildRows = () => {
  const byRoute = new Map(products.map((p) => [p.to, p]));
  const menu = (nav[0].group || []).map((it) => byRoute.get(it.to)).filter(Boolean);
  const used = new Set(menu.map((p) => p.to));
  return [...menu, ...products.filter((p) => !used.has(p.to))];
};

const rows = [flagship, ...buildRows()];

const URL = 'https://www.arinox.ai/industries';
const productList = {
  '@type': 'ItemList',
  name: 'Arinox products',
  itemListElement: rows.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: p.name.replace('™', ''),
    description: p.short,
    url: `https://www.arinox.ai${p.to}`,
  })),
};

const Industries = () => (
  <>
    <SEO
      title="Products | Arinox AI"
      description="KOGO OS, our flagship agentic operating system, plus CommandCore and AI systems for marketing, fashion, manufacturing, construction and security."
      canonical={URL}
      jsonLd={[productList, faqJsonLd(productsFaq.items, URL)]}
    />

    <div className="hm hm-products" data-no-reveal>
      <section className="hm-products__open">
        <PageField shape="suite" />
        <div className="hm-in relative">
          <h1>{industriesMeta.title}</h1>
          <p className="hm-lead">{industriesMeta.lead}</p>
          <Link className="hm-btn hm-btn--ember" to="/contact">Book a call</Link>
        </div>
      </section>

      <section className="hm-in">
        <ul className="hm-panel hm-panel--pairs">
          {rows.map((p, i) => (
            <PanelCell key={p.id} turn={i % 2} data-product={p.id}>
              <div className="hm-cell__text">
                <h2><Link to={p.to}>{p.name}</Link></h2>
                <p className="hm-cell__role">{p.tagline}</p>
                <p>{p.short}</p>
                <dl>
                  {p.info.filter((r) => p === flagship || r.t !== 'Agents').map((r) => (
                    <div key={r.t}>
                      <dt>{r.t}</dt>
                      <dd>{r.d}</dd>
                    </div>
                  ))}
                </dl>
                <span className="hm-link" aria-hidden="true">{p.cta}</span>
              </div>
              {SCENE[p.id] ? <SceneFilm name={SCENE[p.id]} /> : <MachineRange />}
            </PanelCell>
          ))}
        </ul>
        <p className="hm-lead hm-products__spine">{industriesMeta.spine}</p>
      </section>

      <section className="hm-in hm-faq hm-dark hm-products__faq" id="faq">
        <h2>{productsFaq.title}</h2>
        <div>
          <PricingFaq items={productsFaq.items} />
          <GuideLinks slugs={['what-is-kogo-os', 'what-is-commandcore']} />
        </div>
      </section>
    </div>

    <CtaBand
      field="ground"
      title="Start with your industry."
      offer={
        <>
          One working session to map the first workflow worth transforming in your sector, and{' '}
          <b className="font-medium text-white">you keep the roadmap either way.</b>
        </>
      }
    />
  </>
);

export default Industries;
