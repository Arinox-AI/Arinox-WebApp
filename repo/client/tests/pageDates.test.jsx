// Freshness + citation signals: real page dates (mirrors the sitemap), the
// WebPage node, and the outbound source lists.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { renderToString } from 'react-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import SEO from '../src/components/ui/SEO';
import { PAGE_LASTMOD, CASE_STUDIES_LASTMOD, lastModifiedFor, formatDate } from '../src/data/pageDates';
import { home } from '../src/data/site';

const require = createRequire(import.meta.url);
const sitemap = require('../../server/src/data/sitemap.js');

const graphFor = (props) => {
  const ctx = {};
  renderToString(<HelmetProvider context={ctx}><SEO {...props} /></HelmetProvider>);
  const s = ctx.helmet.script.toString();
  return JSON.parse(s.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''))['@graph'];
};

describe('page dates', () => {
  it('match the sitemap lastmod values exactly', () => {
    const fromSitemap = Object.fromEntries(sitemap.STATIC_PAGES.map((p) => [p.path, p.lastmod]));
    expect(PAGE_LASTMOD).toEqual(fromSitemap);
    expect(CASE_STUDIES_LASTMOD).toBe(sitemap.CASE_STUDIES_LASTMOD);
  });

  it('resolve from a path or a URL, with case studies covered and unknown routes empty', () => {
    expect(lastModifiedFor('/commandcore/')).toBe(PAGE_LASTMOD['/commandcore']);
    expect(lastModifiedFor('https://www.arinox.ai/')).toBe(PAGE_LASTMOD['/']);
    expect(lastModifiedFor('/case-studies/claims-processing')).toBe(CASE_STUDIES_LASTMOD);
    expect(lastModifiedFor('/nope')).toBeNull();
  });

  it('format without timezone drift and never lie in the future', () => {
    expect(formatDate('2026-12-04')).toBe('4 December 2026');
    const today = new Date().toISOString().slice(0, 10);
    Object.values(PAGE_LASTMOD).forEach((d) => expect(d <= today).toBe(true));
  });

  it('SEO emits a WebPage with dateModified, none on noindex pages', () => {
    const g = graphFor({ title: 'CommandCore | Arinox AI', canonical: 'https://www.arinox.ai/commandcore' });
    const page = g.find((n) => n['@type'] === 'WebPage');
    expect(page.dateModified).toBe(PAGE_LASTMOD['/commandcore']);
    expect(page.isPartOf['@id']).toBe('https://www.arinox.ai/#website');
    expect(graphFor({ title: '404', canonical: 'https://www.arinox.ai/x', noindex: true }).some((n) => n['@type'] === 'WebPage')).toBe(false);
  });
});

describe('Home definition', () => {
  it('Home opens with an "Arinox AI is" definition of 10-40 words', () => {
    expect(home.definition.startsWith('Arinox AI is a Bengaluru-based')).toBe(true);
    const words = home.definition.split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(10);
    expect(words).toBeLessThanOrEqual(40);
  });
});
