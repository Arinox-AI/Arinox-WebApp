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
 * Which HTML, per request path:
 *   - the page prerendered at build, client/dist/_ssr/<path>/index.html
 *     (scripts/prerender.mjs), so crawlers get the real content; else
 *   - the empty-root shell, client/dist/shell.html. Never dist/index.html:
 *     that is now the prerendered HOME page.
 *
 * Providers, in order:
 *   1. local dev / self-hosted prod: read client/dist directly.
 *   2. Vercel serverless (the static build is not part of the fn bundle):
 *      fetch the file from <origin> and cache it for 60 s. /_ssr/* and
 *      /shell.html are plain static files there, never routed back here.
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

const DIST = path.join(__dirname, '..', '..', '..', 'client', 'dist');

/* Only plain route paths map to a prerendered file (no dots, no '..'). */
const prerenderPath = (pathname) => {
  const p = String(pathname || '').replace(/\/+$/, '');
  return /^(\/[a-z0-9-]+)+$/i.test(p) ? `/_ssr${p}/index.html` : null;
};

const readDist = (rel) => {
  try {
    return fs.readFileSync(path.join(DIST, ...rel.split('/').filter(Boolean)), 'utf8');
  } catch {
    return null;
  }
};

const localShell = (pathname) => {
  // server/src/services -> ../../.. = repo/ -> repo/client/dist
  const pre = prerenderPath(pathname);
  return (pre && readDist(pre)) || readDist('/shell.html');
};

const originCache = new Map(); // file path -> { html, status, fetchedAt }

/* Fetch a static file from the deployed site. Resolves { html, status }:
   status is the HTTP status, or null when the origin could not be reached
   (so "missing" and "unknown" stay distinguishable). */
const fetchOriginFile = async (file) => {
  const hit = originCache.get(file);
  if (hit && Date.now() - hit.fetchedAt < SHELL_TTL_MS) return hit;
  const origin = process.env.SITE_URL || PROD_ORIGIN_FALLBACK;
  if (/localhost|127\.0\.0\.1/.test(origin)) return { html: null, status: null }; // never loop in dev
  let entry;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), SHELL_FETCH_TIMEOUT_MS);
    const res = await fetch(`${origin.replace(/\/+$/, '')}${file}`, { signal: ctrl.signal });
    clearTimeout(timer);
    entry = { html: res.ok ? await res.text() : null, status: res.status, fetchedAt: Date.now() };
  } catch (err) {
    console.warn(`[metaShell] origin ${file} unavailable:`, err.message);
    return { html: null, status: null };
  }
  originCache.set(file, entry);
  return entry;
};

const fetchOrigin = async (file) => (await fetchOriginFile(file)).html;

/* Was a page for this path prerendered at build? true / false, or null when
   that cannot be told (no local build and the origin is unreachable). */
const hasPrerender = async (pathname) => {
  const pre = prerenderPath(pathname);
  if (!pre) return false;
  if (readDist(pre)) return true;
  if (readDist('/shell.html') || process.env.VITEST) return readDist('/shell.html') ? false : null;
  const { html, status } = await fetchOriginFile(pre);
  if (html) return true;
  return status === 404 ? false : null;
};

/* The page prerendered at build for this path, or null. */
const getPrerender = async (pathname) => {
  const pre = prerenderPath(pathname);
  if (!pre) return null;
  const local = readDist(pre);
  if (local || process.env.VITEST || readDist('/shell.html')) return local;
  return fetchOrigin(pre);
};

/* The prerendered page for this path, else the empty-root shell. In tests
   never go to the network — the local dist read covers this repo. */
const getShell = async (pathname) => {
  const local = localShell(pathname);
  if (local) return local;
  if (process.env.VITEST) return null;
  return (await getPrerender(pathname)) || fetchOrigin('/shell.html');
};

/* Rewrite the head of the real index.html for one request. */
const injectMeta = (html, meta) => {
  let out = html;

  const put = (which, key, value) => {
    const rx = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, 'i');
    if (rx.test(out)) out = out.replace(rx, `<meta ${which}="${key}" content="${esc(value)}" />`);
  };

  out = out.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title>${esc(meta.title)}</title>`);
  put('property', 'og:title', meta.title);
  put('property', 'og:description', meta.description);
  put('property', 'og:url', meta.canonical);
  put('property', 'og:image', meta.image);
  put('property', 'og:type', meta.type);
  put('name', 'twitter:title', meta.title);
  put('name', 'twitter:description', meta.description);
  put('name', 'twitter:image', meta.image);
  put('name', 'description', meta.description);
  if (meta.noindex) put('name', 'robots', 'noindex, follow');

  const canonical = `<link rel="canonical" href="${esc(meta.canonical)}" />`;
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
  <meta property="og:title" content="${esc(meta.title)}" />
  <meta property="og:description" content="${esc(meta.description)}" />
  <meta property="og:url" content="${esc(meta.canonical)}" />
  <meta property="og:image" content="${esc(meta.image)}" />
  <meta property="og:type" content="${esc(meta.type)}" />
  <meta http-equiv="refresh" content="0;url=${esc(meta.canonical)}" />
</head>
<body><p>Redirecting to <a href="${esc(meta.canonical)}">Arinox AI</a>&hellip;</p></body>
</html>`;

module.exports = { getShell, getPrerender, hasPrerender, injectMeta, minimalShell, esc, seoOrigin };
