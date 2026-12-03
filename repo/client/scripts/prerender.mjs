/* Build step 3 of 3 (after `vite build` and `vite build --ssr`): write one
   real HTML file per static route into client/dist, so the first response of
   every page carries its content, links, JSON-LD and its own <head> tags.

   Outputs
     dist/index.html               Home, prerendered
     dist/<route>/index.html       every other static route, case studies, blog posts
     dist/404.html                 NotFound page (served with status 404)
     dist/shell.html               the bare SPA template (blog posts + the
                                   server meta shell still use it)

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

/* The template's default title + Helmet-managed tags are replaced per page. */
const baseHead = template
  .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
  .replace(/[ \t]*<(meta|link) data-rh="true"[^>]*>\s*\n?/gi, '');

const { render, STATIC_ROUTES, CASE_STUDY_ROUTES, BLOG_ROUTES, NOT_FOUND_ROUTE } = await import(pathToFileURL(ssrEntry).href);

const page = async (route) => {
  const { html, helmet } = await render(route);
  if (!helmet) throw new Error(`prerender: no Helmet output for ${route}`);
  const title = helmet.title.toString();
  if (!/<title[^>]*>[^<]+<\/title>/.test(title)) throw new Error(`prerender: empty <title> for ${route}`);
  if (!/<h1[\s>]/.test(html)) throw new Error(`prerender: no <h1> rendered for ${route}`);
  const head = [title, helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()]
    .filter(Boolean).join('\n    ');
  return baseHead
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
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
