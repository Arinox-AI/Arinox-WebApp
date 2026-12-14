/**
 * metaShell — server-side HTML meta injection for SPA routes that social
 * crawlers and search bots fetch without executing JavaScript.
 *
 * The site is a client-rendered SPA: per-page heroes' tags only exist after
 * React boots (react-helmet). Bots that don't execute JS (LinkedIn/WhatsApp/
 * Slack link previews, a lot of crawlers) therefore saw generic home metas
 * for every deep link. This module reloads the compiled index.html and
 * rewrites the <head> per request, keeping ONE file for both consumers.
 *
 * Providers, in order:
 *   1. local dev / self-hosted prod: read client/dist/index.html directly.
 *   2. Vercel serverless (the static build is not part of the fn bundle):
 *      fetch <origin>/index.html once and cache it for 60 s.
 *   3. neither available: a minimal HTML stub with correct metas + a
 *      redirect to the canonical URL (never silently serve home metas).
 */
const fs = require('fs');
const path = require('path');
const { seoOrigin } = require('../utils/seoOrigin');

const PROD_ORIGIN_FALLBACK = 'https://www.arinox.ai';
const SHELL_TTL_MS = 60_000;
const SHELL_FETCH_TIMEOUT_MS = 3000;

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const originCache = {}; // file -> { html, fetchedAt }

// server/src/services -> ../../.. = repo/ -> repo/client/dist
const CLIENT_DIST = path.join(__dirname, '..', '..', '..', 'client', 'dist');

const readDist = (file) => {
  try {
    return fs.readFileSync(path.join(CLIENT_DIST, file), 'utf8');
  } catch {
    return null;
  }
};

/* Prerendered page for a route, or null. Only plain route paths map to files
   (no dots, so no traversal and no asset names). Tests point PRERENDER_DIR at
   a fixture; under Vitest without it, lookups are off so suites stay hermetic. */
const readPrerendered = (pathname) => {
  const dir = process.env.PRERENDER_DIR || (process.env.VITEST ? null : CLIENT_DIST);
  if (!dir || !/^\/[a-z0-9/-]*$/.test(pathname)) return null;
  const parts = pathname.split('/').filter(Boolean);
  try {
    return fs.readFileSync(path.join(dir, ...parts, 'index.html'), 'utf8');
  } catch {
    return null;
  }
};

/* A build file fetched from the deployed site (Vercel: the static build is
   not part of the function bundle), cached for 60 s. */
const originFile = async (file) => {
  const hit = originCache[file];
  if (hit && Date.now() - hit.fetchedAt < SHELL_TTL_MS) return hit.html;
  const origin = process.env.SITE_URL || PROD_ORIGIN_FALLBACK;
  if (/localhost|127\.0\.0\.1/.test(origin)) return null; // never loop in dev
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), SHELL_FETCH_TIMEOUT_MS);
    const res = await fetch(`${origin.replace(/\/+$/, '')}/${file}`, { signal: ctrl.signal });
    clearTimeout(timer);
    // 404.html is itself served with status 404 by the platform fallback.
    if (!res.ok && !(file === '404.html' && res.status === 404)) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    originCache[file] = { html, fetchedAt: Date.now() };
    return html;
  } catch (err) {
    console.warn(`[metaShell] origin ${file} unavailable:`, err.message);
    return null;
  }
};

/* Local build first; in tests never go to the network. */
const buildFile = async (file) => {
  const local = readDist(file);
  if (local) return local;
  if (process.env.VITEST) return null;
  return originFile(file);
};

/* The bare SPA template. dist/index.html is the prerendered Home now, so the
   build also writes the untouched template as dist/shell.html. */
const getShell = () => buildFile('shell.html');

/* The prerendered NotFound page (noindex), for real 404 responses. */
const getNotFoundPage = () => buildFile('404.html');

/* Rewrite the head of the real index.html for one request. */
const injectMeta = (html, meta) => {
  let out = html;

  const put = (which, key, value) => {
    const rx = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, 'i');
    // data-rh keeps the tag Helmet-managed, so the client replaces it rather
    // than adding a duplicate after hydration.
    if (rx.test(out)) out = out.replace(rx, () => `<meta data-rh="true" ${which}="${key}" content="${esc(value)}" />`);
  };

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(meta.title)}</title>`);
  // Same 155-character limit as the client's <SEO>.
  const full = meta.description || '';
  const description = full.length <= 155 ? full : `${full.slice(0, full.lastIndexOf(' ', 154))}…`;
  put('property', 'og:title', meta.title);
  put('property', 'og:description', description);
  put('property', 'og:url', meta.canonical);
  put('property', 'og:image', meta.image);
  put('property', 'og:type', meta.type);
  put('name', 'twitter:title', meta.title);
  put('name', 'twitter:description', description);
  put('name', 'twitter:image', meta.image);
  put('name', 'description', description);

  const canonical = `<link data-rh="true" rel="canonical" href="${esc(meta.canonical)}" />`;
  if (/<link[^>]+rel=["']canonical["'][^>]*>/i.test(out)) {
    out = out.replace(/<link[^>]+rel=["']canonical["'][^>]*>/i, canonical);
  } else {
    out = out.replace(/<\/head>/i, `  ${canonical}\n  </head>`);
  }

  if (meta.jsonLd) {
    // `</script>` inside JSON strings would break out of the tag - canonical
    // practice is to escape every '<'.
    const json = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
    out = out.replace(/<\/head>/i, `  <script type="application/ld+json">${json}</script>\n  </head>`);
  }
  return out;
};

/* Last-resort stub when the real shell cannot be loaded anywhere. */
const minimalShell = (meta) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="robots" content="noindex" />
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}" />
  <link rel="canonical" href="${esc(meta.canonical)}" />
  <meta property="og:title" content="${esc(meta.title)}" />
  <meta property="og:description" content="${esc(meta.description)}" />
  <meta property="og:url" content="${esc(meta.canonical)}" />
  <meta property="og:image" content="${esc(meta.image)}" />
  <meta property="og:type" content="${esc(meta.type)}" />
  <meta http-equiv="refresh" content="0;url=${esc(meta.canonical)}" />
${meta.jsonLd ? `  <script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body><p>Redirecting to <a href="${esc(meta.canonical)}">Arinox AI</a>&hellip;</p></body>
</html>`;

module.exports = { getShell, getNotFoundPage, injectMeta, minimalShell, esc, seoOrigin, readPrerendered };
