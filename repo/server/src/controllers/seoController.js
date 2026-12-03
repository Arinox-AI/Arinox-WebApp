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

module.exports = { blogIndex, blogSlug, blogRss, caseStudySlug, publishedSlugs, staticPage, prerendered };
