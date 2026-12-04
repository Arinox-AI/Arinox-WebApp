// SEO head output, rendered the way the build-time prerender renders it
// (react-dom/server + Helmet context, node env): one set of tags per page,
// one JSON-LD @graph with the Organization node, WebSite on Home,
// BreadcrumbList elsewhere, noindex on the 404, VideoObject for the films.
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import SEO, { videoJsonLd, serviceJsonLd } from '../src/components/ui/SEO';
import { marketingSuite } from '../src/data/marketingSuite';
import { fashionLifestyleSuite } from '../src/data/fashionLifestyleSuite';
import { digitalTwinSuite } from '../src/data/digitalTwinSuite';

const head = (props) => {
  const ctx = {};
  renderToString(<HelmetProvider context={ctx}><SEO {...props} /></HelmetProvider>);
  const { helmet } = ctx;
  const script = helmet.script.toString();
  const json = JSON.parse(script.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''));
  return { meta: helmet.meta.toString(), link: helmet.link.toString(), graph: json['@graph'], json };
};

describe('SEO head', () => {
  it('Home: one description, canonical, Organization + WebSite', () => {
    const { meta, link, graph, json } = head({ title: 'Arinox AI | Home', description: 'Home desc', canonical: 'https://www.arinox.ai/' });
    expect(json['@context']).toBe('https://schema.org');
    expect(meta.match(/name="description"/g)).toHaveLength(1);
    expect(link).toContain('href="https://www.arinox.ai/"');
    expect(graph.map((n) => n['@type'])).toEqual(['Organization', 'WebSite', 'WebPage']);
    const org = graph[0];
    expect(org.sameAs).toContain('https://www.youtube.com/@arinoxai');
    // The Organization keeps its own description, not the page's.
    expect(org.description).not.toBe('Home desc');
  });

  it('subpages get a BreadcrumbList and page schema joins the same graph', () => {
    const { graph } = head({
      title: 'Marketing OS | The AI way to market | Arinox AI',
      canonical: 'https://www.arinox.ai/industries/marketing',
      breadcrumbs: [{ name: 'Products', url: 'https://www.arinox.ai/industries' }],
      jsonLd: [serviceJsonLd({ name: 'Marketing OS', description: 'd', url: 'https://www.arinox.ai/industries/marketing', serviceType: 't' })],
    });
    expect(graph.map((n) => n['@type'])).toEqual(['Organization', 'BreadcrumbList', 'WebPage', 'Service']);
    const crumbs = graph[1].itemListElement.map((i) => [i.position, i.name, i.item]);
    expect(crumbs).toEqual([
      [1, 'Home', 'https://www.arinox.ai/'],
      [2, 'Products', 'https://www.arinox.ai/industries'],
      [3, 'Marketing OS', 'https://www.arinox.ai/industries/marketing'],
    ]);
    expect(graph[3].provider).toEqual({ '@id': 'https://www.arinox.ai/#organization' });
  });

  it('a page jsonLd with its own @context is merged without it', () => {
    const { graph } = head({ canonical: 'https://www.arinox.ai/pricing', jsonLd: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [] } });
    const faq = graph.find((n) => n['@type'] === 'FAQPage');
    expect(faq).toBeTruthy();
    expect(faq['@context']).toBeUndefined();
  });

  it('404: noindex, no canonical, no breadcrumb', () => {
    const { meta, link, graph } = head({ title: 'Page not found | Arinox AI', noindex: true });
    expect(meta).toContain('content="noindex, follow"');
    expect(link).not.toContain('canonical');
    expect(graph.map((n) => n['@type'])).toEqual(['Organization']);
  });
});

describe('suite films carry VideoObject data', () => {
  for (const [name, suite] of [['Marketing OS', marketingSuite], ['F&L OS', fashionLifestyleSuite], ['DT++', digitalTwinSuite]]) {
    it(`${name}: uploadDate + ISO duration`, () => {
      const v = videoJsonLd(suite.film, 'desc');
      expect(v['@type']).toBe('VideoObject');
      expect(v.uploadDate).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(v.duration).toMatch(/^PT(\d+M)?\d+S$/);
      expect(v.thumbnailUrl).toContain(suite.film.youtubeId);
    });
  }
});
