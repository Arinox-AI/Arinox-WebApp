/**
 * seoController — server-rendered meta shells + RSS for the blog surfaces,
 * plus the slug list used by /sitemap.xml. Everything degrades gracefully:
 * no Supabase → generic blog metas; DB hiccup/timeout → same. A post the DB
 * confirms does not exist (and is not a prerendered local post) → real 404.
 */
const supabase = require('../config/supabase');
const { getShell, getNotFoundPage, injectMeta, minimalShell, esc, seoOrigin, readPrerendered } = require('../services/metaShell');
const { CASE_STUDY_SLUGS, BLOG_POSTS } = require('../data/sitemap');

const BLOG_DESC = 'Field notes from the AI transformation frontier. Strategy, case studies, technology insights, and research from the Arinox AI team.';
const SITE_DESC = 'Arinox is an AI transformation company. We implement private AI end to end through CommandCore and KOGO OS, on your own infrastructure or cloud, so your data stays under your control wherever it runs. Built in India.';

const withTimeout = async (q, ms = 2500) => {
  const sleep = new Promise((resolve) => setTimeout(() => resolve('__timeout__'), ms));
  const result = await Promise.race([q, sleep]).catch(() => null);
  return result === '__timeout__' ? null : result;
};

const absImage = (u, base) =>
  (u && /^https?:\/\//i.test(u) ? u : `${base}${u || '/og-image.png'}`);

const fullTitle = (title) => (title && title.includes('Arinox') ? title : `${title} | Arinox AI`);

const articleJsonLd = (post, base) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.title,
  ...(post.excerpt ? { description: post.excerpt } : {}),
  ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
  author: {
    '@type': post.authorName === 'Arinox AI Team' ? 'Organization' : 'Person',
    name: post.authorName || 'Arinox AI Team',
  },
  publisher: {
    '@type': 'Organization',
    name: 'Arinox AI',
    logo: { '@type': 'ImageObject', url: `${base}/logo.png` },
  },
  mainEntityOfPage: { '@type': 'WebPage', '@id': `${base}/blog/${post.slug}` },
});

const sendShell = async (meta, res, next) => {
  try {
    const shell = await getShell();
    // The shell path is per-request; never let a CDN cache a rewritten page.
    res.setHeader('Cache-Control', 'no-store');
    res.type('html').send(shell ? injectMeta(shell, meta) : minimalShell(meta));
  } catch (err) { next(err); }
};

/* The prerendered NotFound page (noindex) with status 404; a plain-text 404
   if the build output cannot be reached. */
const sendNotFound = async (res, next) => {
  try {
    const html = await getNotFoundPage();
    res.setHeader('Cache-Control', 'no-store');
    if (html) return res.status(404).type('html').send(html);
    return res.status(404).type('text/plain').send('Not found');
  } catch (err) { return next(err); }
};

const blogIndexMeta = async (base) => ({
  title: 'Blog & Research | Arinox AI',
  description: BLOG_DESC,
  canonical: `${base}/blog`,
  image: `${base}/og-image.png`,
  type: 'website',
});

/* GET * (first HTML handler) - serve the build-time prerendered page
   (client/dist/<route>/index.html, written by client/scripts/prerender.mjs)
   when one exists: full content, links, JSON-LD and the page's own <head>.
   Anything else falls through to the meta-shell handlers below. On Vercel
   the static layer serves these files directly; this covers `npm start`. */
const prerendered = (req, res, next) => {
  const html = readPrerendered(req.path);
  if (!html) return next();
  res.setHeader('Cache-Control', 'no-cache');
  return res.type('html').send(html);
};

/* Fallback when no prerendered file exists (e.g. before the first build):
   server-rendered canonicals for every indexable SPA page, so crawlers that
   do not execute JavaScript still get the self-referencing URL. */
const staticPage = (req, res, next) => {
  const base = seoOrigin();
  const pathname = req.path === '/' ? '/' : req.path.replace(/\/+$/, '');
  return sendShell({
    title: 'Arinox AI | Private AI, Implemented End-to-End',
    description: SITE_DESC,
    canonical: `${base}${pathname}`,
    image: `${base}/og-image.png`,
    type: 'website',
  }, res, next);
};

/* GET /blog */
const blogIndex = async (req, res, next) => {
  const base = seoOrigin();
  sendShell(await blogIndexMeta(base), res, next);
};

/* GET /blog/:slug */
const blogSlug = async (req, res, next) => {
  try {
    const base = seoOrigin();
    const slug = String(req.params.slug || '').slice(0, 200);
    // select('*') mirrors blogController.getPostBySlug - explicit column
    // lists drift out of sync with the table schema and 400 the whole query.
    const result = supabase
      ? await withTimeout(supabase.from('BlogPosts').select('*').eq('slug', slug).eq('published', true).maybeSingle())
      : null;
    const post = result && !result.error && result.data ? result.data : null;
    // A row without a title/slug cannot build sane metas.
    if (post && post.title && post.slug) {
      return sendShell({
        title: fullTitle(post.title),
        description: post.excerpt || BLOG_DESC,
        canonical: `${base}/blog/${encodeURIComponent(post.slug)}`,
        image: absImage(post.coverImage, base),
        type: 'article',
        jsonLd: articleJsonLd(post, base),
      }, res, next);
    }
    // The DB answered and has no such post (and it is not a local post, which
    // would have been served as a prerendered file): a real 404.
    const dbAnswered = Boolean(result && !result.error);
    if (dbAnswered && !BLOG_POSTS.some((p) => p.slug === slug)) return sendNotFound(res, next);
    // DB unavailable or slow: blog-index metas keep crawlers healthy.
    sendShell(await blogIndexMeta(base), res, next);
  } catch (err) { next(err); }
};

/* GET /rss.xml — local posts (client/src/data/blogPosts.js, mirrored in
   data/sitemap.js) merged with Supabase-published posts, newest first. The
   local posts keep the feed populated when the DB is unavailable. */
const blogRss = async (req, res, next) => {
  try {
    const base = seoOrigin();
    let items = [];
    let dbItems = [];
    if (supabase) {
      const q = supabase
        .from('BlogPosts')
        .select('title,slug,excerpt,authorName,authorRole,publishedAt,coverImage')
        .eq('published', true)
        .order('publishedAt', { ascending: false })
        .limit(50);
      const result = await withTimeout(q);
      if (result && !result.error) dbItems = result.data || [];
    }
    const localSlugs = new Set(BLOG_POSTS.map((p) => p.slug));
    items = [
      ...BLOG_POSTS.map((p) => ({ title: p.title, slug: p.slug, excerpt: p.excerpt, publishedAt: p.lastmod })),
      ...dbItems.filter((p) => !localSlugs.has(p.slug)),
    ].sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Arinox AI Blog</title>
    <link>${base}/blog</link>
    <description>${esc(BLOG_DESC)}</description>
    <generator>Arinox website</generator>
${items.map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${base}/blog/${esc(p.slug)}</link>
      <guid isPermaLink="true">${base}/blog/${esc(p.slug)}</guid>
      <description>${esc(p.excerpt || '')}</description>
      ${p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ''}
    </item>`).join('\n')}
  </channel>
</rss>`;
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.type('application/rss+xml; charset=utf-8').send(xml);
  } catch (err) { next(err); }
};

/* Published blog slugs for the sitemap; [] on any failure. */
const publishedSlugs = async () => {
  if (!supabase) return [];
  const q = supabase
    .from('BlogPosts')
    .select('slug')
    .eq('published', true)
    .order('publishedAt', { ascending: false })
    .limit(200);
  const result = await withTimeout(q);
  if (!result || result.error) return [];
  return (result.data || []).map((p) => p.slug).filter(Boolean);
};

/* GET /case-studies/:slug — case-study metas with the deep canonical. The
   24 use-case titles live in the client ESM data map (caseStudies.js);
   mirroring them server-side would create a second copy of content, so the
   shell carries the canonical deep URL + section identity and bots that
   execute JS read the full per-case title from the HTML. */
const caseStudySlug = async (req, res, next) => {
  try {
    const base = seoOrigin();
    const slug = String(req.params.slug || '').slice(0, 200);
    // Unknown slugs are not pages: the real 404.
    if (!CASE_STUDY_SLUGS.includes(slug)) return sendNotFound(res, next);
    sendShell({
      title: 'Case Study | Private AI in Production | Arinox AI',
      description: 'Deployed inside the perimeter. Private AI case studies across BFSI, Healthcare, Manufacturing, Defence, Government, FMCG, and Retail, verified where published.',
      canonical: `${base}/case-studies/${encodeURIComponent(slug)}`,
      image: `${base}/og-image.png`,
      type: 'article',
    }, res, next);
  } catch (err) { next(err); }
};

/* GET /industry/:id — per-industry metas. The 7 industries are a small fixed
   list, so the label + summary are mirrored here, word for word from
   client/src/data/industryProfiles.js (keep them in step); an unknown id falls back to the
   case-studies hub so crawlers never get a broken canonical. */
const INDUSTRIES = {
  bfsi: ['BFSI', 'Across banking and financial services: an AI-orchestrated contact floor live at a PSU bank, autonomous tax data retrieval for mortgage operations, and an expense agent that pushes approved claims straight into the ERP with an audit trail of every action.'],
  healthcare: ['Healthcare', 'Agents for hospitals and healthcare operations: first-touch patient queries handled inside the hospital network, claims processed at roughly double the throughput, and clinical protocols kept through staff turnover with every answer cited to its source.'],
  manufacturing: ['Manufacturing', 'Agents for factories and manufacturers: demand forecasting that cuts surplus inventory, predictive maintenance that flags drift before failure, constraint-aware production scheduling, and a multi-agent pipeline that processes 100K+ part lines without adding headcount.'],
  defence: ['Defence', 'Deployed on classified, air-gapped networks with zero cloud dependency: multi-source situational awareness with the National Data Centre, geospatial analysis on edge hardware, a live ledger of critical assets, and drone threat detection that gives the operator a ranked, explainable read.'],
  government: ['Government', 'Agents for public bodies: round-the-clock tender monitoring with alerts within hours of publication, policy precedents kept through officer rotation with answers cited to source, and cross-department analytics across disconnected citizen databases.'],
  fmcg: ['FMCG', 'Agents across the FMCG chain: demand forecasting and replenishment, live distributor visibility for route-to-market, outlet-level shelf and out-of-stock detection, and one governed data layer across seven-plus business units.'],
  retail: ['Retail', 'Agents for stores and contact centres: every customer call scored instead of a sample, incentive payouts computed with a full audit trail, and existing CCTV turned into a decision layer for staffing, service and sales.'],
};

const industrySlug = async (req, res, next) => {
  try {
    const base = seoOrigin();
    const id = String(req.params.id || '').slice(0, 60).toLowerCase();
    const hit = Object.prototype.hasOwnProperty.call(INDUSTRIES, id) ? INDUSTRIES[id] : null;
    if (!hit) {
      return sendShell({
        title: 'Case Studies | Private AI in Production | Arinox AI',
        description: 'Deployed inside the perimeter. Private AI case studies across BFSI, Healthcare, Manufacturing, Defence, Government, FMCG, and Retail, verified where published.',
        canonical: `${base}/case-studies`,
        image: `${base}/og-image.jpg`,
        type: 'website',
      }, res, next);
    }
    const [label, description] = hit;
    sendShell({
      title: `${label} | Private AI for ${label} | Arinox AI`,
      description,
      canonical: `${base}/industry/${id}`,
      image: `${base}/og-image.jpg`,
      type: 'website',
      jsonLd: industryJsonLd(label, description, id, base),
    }, res, next);
  } catch (err) { next(err); }
};

const industryJsonLd = (label, description, id, base) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: `Private AI for ${label}`,
  description,
  url: `${base}/industry/${id}`,
  isPartOf: { '@type': 'WebSite', name: 'Arinox AI', url: base },
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Industries', item: `${base}/case-studies` },
      { '@type': 'ListItem', position: 2, name: label, item: `${base}/industry/${id}` },
    ],
  },
});

/* GET /case-studies — the industries index. Lists the 7 industry pages as an
   ItemList so crawlers and answer engines see the structure without JS. */
const caseStudiesIndex = async (req, res, next) => {
  try {
    const base = seoOrigin();
    const description = 'Deployed inside the perimeter. Private AI case studies across BFSI, Healthcare, Manufacturing, Defence, Government, FMCG, and Retail, verified where published.';
    sendShell({
      title: 'Industries & Case Studies | Private AI in Production | Arinox AI',
      description,
      canonical: `${base}/case-studies`,
      image: `${base}/og-image.jpg`,
      type: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Industries & case studies',
        description,
        url: `${base}/case-studies`,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: Object.entries(INDUSTRIES).map(([id, [label]], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: label,
            url: `${base}/industry/${id}`,
          })),
        },
      },
    }, res, next);
  } catch (err) { next(err); }
};

module.exports = { blogIndex, blogSlug, blogRss, caseStudySlug, caseStudiesIndex, industrySlug, publishedSlugs, staticPage, prerendered };
