import { Link } from 'react-router-dom';
import SEO from '../components/ui/SEO';
import { Label } from '../components/site/Layout';
import { Section } from '../components/site/Section';
import { CtaBand } from '../components/site/Shell';
import { SceneFilm } from '../components/site/SceneFilm';
import { PageField } from '../components/site/PageField';
import { sectors, anchorDeployment, caseSlug } from '../data/caseStudies';
import { industryList } from '../data/industryProfiles';
import { industryScene } from '../data/industryScenes';

/* ─── Industries & case studies (/case-studies) ─────────────
   The index. Each industry has its own page (/industry/:id) carrying the
   full case write-ups, so this page no longer repeats them: it lists every
   industry with its cases, linking to the industry page and to each case's
   own page. Sectors without an industry page (Specialist agents) are listed
   too, so no case is left unreachable. The URL stays /case-studies: it is
   indexed and linked from the home page, footer, menu and every case page.
   Copy is the page's original copy. ─────────────────────── */

const hasPage = new Set(industryList.map((s) => s.id));

const CaseStudies = () => (
  <>
    <SEO
      title="Case Studies | Arinox AI"
      description="Deployed inside the perimeter. Private AI case studies across BFSI, healthcare, manufacturing, defence, government, FMCG and retail, verified where published."
      canonical="https://www.arinox.ai/case-studies"
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Industries & case studies',
        url: 'https://www.arinox.ai/case-studies',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: industryList.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: s.label,
            url: `https://www.arinox.ai/industry/${s.id}`,
          })),
        },
      }}
    />

    <div className="hm hm-products" data-no-reveal>
      <section className="hm-products__open">
        <PageField shape="shelf" />
        <div className="hm-in relative">
          <h1>Deployed inside the perimeter.</h1>
          <p className="hm-lead">
            Every solution runs on your hardware, under your governance, with your data never
            leaving your premises. Pick an industry to see what we&apos;ve built, shipped, and operated.
          </p>
          <Link className="hm-btn hm-btn--ember" to="/contact">Book a call</Link>
        </div>
      </section>

      {/* One row per industry: the picture, then every case with its published result */}
      <section id="industries" className="hm-in ind-index">
        <nav aria-label="Industries on this page">
          {sectors.map((s) => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
        </nav>
        {sectors.map((s) => (
          <article key={s.id} id={s.id}>
            <SceneFilm name={industryScene[s.id]} />
            <div>
              <header>
                <h2>{s.label}</h2>
                <p>{s.regHook.split(' · ').join(', ')}</p>
                {hasPage.has(s.id) && <Link className="hm-link" to={`/industry/${s.id}`}>Open {s.label}</Link>}
              </header>
              <ul>
                {s.useCases.map((c) => {
                  const m = c.metrics?.find((x) => x.basis === 'published');
                  return (
                    <li key={c.title}>
                      <Link to={`/case-studies/${caseSlug(c.title)}`}>{c.title}</Link>
                      {m ? <p><strong>{m.value}</strong> {m.label}</p> : <p aria-hidden="true">Read the case</p>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </div>

    {/* The anchor deployment (unchanged content) */}
    <div className="hm-dark">
    <Section dark id="anchor" border={false}>
      <Label dark>{anchorDeployment.label}</Label>
      <h2 className="mt-5 max-w-2xl font-display text-[1.875rem] leading-tight tracking-[-0.01em] text-phos md:text-[2.625rem]">
        {anchorDeployment.headline}
      </h2>
      <p className="mt-4 font-mono text-[0.78125rem] uppercase tracking-[0.08em] text-ember">{anchorDeployment.client}</p>
      <div className="mt-7 grid gap-7 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
        <div className="space-y-3">
          {anchorDeployment.body.map((p) => (
            <p key={p.slice(0, 24)} className="max-w-2xl text-[1rem] leading-relaxed text-ghost">{p}</p>
          ))}
        </div>
        <div className="border-t border-white/15">
          <div className="border-b border-white/10 py-4">
            <p className="eyebrow text-ember">{anchorDeployment.metricSlot.label}</p>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-ghost">{anchorDeployment.metricSlot.note}</p>
          </div>
          <ul className="mt-4 space-y-2">
            {anchorDeployment.capabilities.map((c) => (
              <li key={c} className="flex gap-3 text-[0.875rem] leading-relaxed text-ghost">
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ember" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
    </div>

    <CtaBand
      field="building"
      title="Start with a problem."
      offer={
        <>
          A focused call where we map your sector&apos;s regulatory constraints to a concrete
          deployment. <b className="font-medium text-white">Zero jargon, zero commitment.</b>
        </>
      }
    />
  </>
);

export default CaseStudies;
