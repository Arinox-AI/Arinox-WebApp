/* Build step 3 of 3 (after `vite build` and `vite build --ssr`): write one
   real HTML file per static route into client/dist, so the first response of
   every page carries its content, links, JSON-LD and its own <head> tags.

   Outputs
     dist/index.html               Home, prerendered
     dist/<route>/index.html       every other static route, case studies, blog posts
     dist/404.html                 NotFound page (served with status 404)
     dist/shell.html               the bare SPA template (blog posts + the
                                   server meta shell still use it)

   Per page it also (1) inlines the one stylesheet as <style> so no CSS request
   blocks first paint, and (2) adds <link rel="modulepreload"> for the route's
   lazy page chunk and its shared deps, read from dist/.vite/manifest.json, so
   the browser fetches them in parallel with the entry script instead of after
   it runs (a shorter critical request chain). dist/shell.html keeps the plain
   stylesheet link and no page preloads.

   The build fails if a route renders without an <h1> or a <title>, so a
   broken page can never ship as an empty prerender. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '..', 'dist');
const ssrEntry = path.resolve(here, '..', 'dist-ssr', 'entry-server.js');

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) {
  throw new Error('prerender: dist/index.html has no empty #root; was it already prerendered?');
}
fs.writeFileSync(path.join(dist, 'shell.html'), template);

/* Inline the stylesheet (the build emits a single CSS file, no per-chunk CSS). */
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/);
const inlineCss = cssLink ? fs.readFileSync(path.join(dist, cssLink[1]), 'utf8') : null;

/* Route -> lazy page chunk, from App.jsx + the client build manifest. */
const manifestPath = path.join(dist, '.vite', 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const appSrc = fs.readFileSync(path.resolve(here, '..', 'src', 'App.jsx'), 'utf8');
const pageOf = Object.fromEntries(
  [...appSrc.matchAll(/const (\w+) = lazy\(\(\) => import\('\.\/pages\/(\w+)'\)\)/g)].map((m) => [m[1], m[2]]),
);
const routeTable = [...appSrc.matchAll(/<Route path="([^"]+)" element=\{<PageTransition><(\w+) \/>/g)]
  .map((m) => ({
    re: new RegExp(`^${m[1].replace(/:[^/]+/g, '[^/]+').replace(/\*/g, '.*')}$`),
    page: pageOf[m[2]],
  }))
  .filter((r) => r.page);
const entryKey = Object.keys(manifest).find((k) => manifest[k].isEntry);
const chunkDeps = (key, seen = new Set()) => {
  const item = manifest[key];
  if (!item || seen.has(key)) return seen;
  seen.add(key);
  (item.imports || []).forEach((k) => chunkDeps(k, seen));
  return seen;
};
const entryFiles = new Set(entryKey ? [...chunkDeps(entryKey)].map((k) => manifest[k].file) : []);

let notFoundRoute = '';
const preloadsFor = (route) => {
  /* The 404 page renders for a path no route matches, so look it up as such. */
  const lookup = route === notFoundRoute ? '/__no-such-route__' : route;
  const hit = routeTable.find((r) => r.re.test(lookup));
  const pageKey = hit && `src/pages/${hit.page}.jsx`;
  if (!pageKey || !manifest[pageKey]) return '';
  return [...chunkDeps(pageKey)]
    .map((k) => manifest[k].file)
    .filter((file) => !entryFiles.has(file))
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`)
    .join('\n    ');
};

/* The template's default title + Helmet-managed tags are replaced per page. */
const baseHead = template
  .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
  .replace(/[ \t]*<(meta|link) data-rh="true"[^>]*>\s*\n?/gi, '');

const { render, STATIC_ROUTES, CASE_STUDY_ROUTES, BLOG_ROUTES, NOT_FOUND_ROUTE } = await import(pathToFileURL(ssrEntry).href);
notFoundRoute = NOT_FOUND_ROUTE;

const page = async (route) => {
  const { html, helmet } = await render(route);
  if (!helmet) throw new Error(`prerender: no Helmet output for ${route}`);
  const title = helmet.title.toString();
  if (!/<title[^>]*>[^<]+<\/title>/.test(title)) throw new Error(`prerender: empty <title> for ${route}`);
  if (!/<h1[\s>]/.test(html)) throw new Error(`prerender: no <h1> rendered for ${route}`);
  const preload = preloadsFor(route);
  const head = [preload, title, helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()]
    .filter(Boolean).join('\n    ');
  const withCss = inlineCss ? baseHead.replace(cssLink[0], () => `<style>${inlineCss}</style>`) : baseHead;
  return withCss
    .replace('</head>', () => `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
};

const outFile = (route) => (route === '/'
  ? path.join(dist, 'index.html')
  : path.join(dist, ...route.split('/').filter(Boolean), 'index.html'));

const routes = [...STATIC_ROUTES, ...CASE_STUDY_ROUTES, ...BLOG_ROUTES];
for (const route of routes) {
  const file = outFile(route);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, await page(route));
}
fs.writeFileSync(path.join(dist, '404.html'), await page(NOT_FOUND_ROUTE));

console.log(`prerender: ${routes.length} routes + 404.html + shell.html written to client/dist`);

/* Not served: the manifest only feeds the preload step above. */
fs.rmSync(path.join(dist, '.vite'), { recursive: true, force: true });
