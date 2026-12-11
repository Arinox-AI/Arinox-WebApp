/* Prerenders every known route to static HTML, so crawlers and AI agents
   that do not run JavaScript get the page's real content (and its own
   title/metas/JSON-LD), and the browser hydrates instead of rendering from
   an empty <div id="root">. Runs after `vite build` and the SSR build of
   src/entry-server.jsx (npm "build").

   Output, in client/dist:
     shell.html                 the untouched build: empty #root. SPA fallback
                                for unknown URLs, and the server's template
                                (server/src/services/metaShell.js).
     404.html                   the Not Found page, served with status 404.
     index.html, <route>/index.html
                                static pages, served by Vercel straight from
                                the filesystem.
     _ssr/<route>/index.html    pages Vercel routes to the API (/blog,
                                /case-studies, /industry): metaShell serves
                                this file when it exists, else the shell. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// PRERENDER_DIST=<dir> prerenders another build (e.g. an unminified one,
// to read React's full hydration warnings while debugging).
const dist = process.env.PRERENDER_DIST ? join(root, process.env.PRERENDER_DIST) : join(root, 'dist');
const shellPath = join(dist, 'shell.html');

// The build writes an empty-root index.html; keep it as the shell before
// index.html is overwritten with the prerendered home page.
copyFileSync(join(dist, 'index.html'), shellPath);
const shell = readFileSync(shellPath, 'utf8');
if (!shell.includes('<div id="root"></div>')) throw new Error('prerender: shell has no empty #root');

const { render, staticRoutes, apiRoutes } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href);

/* Helmet supplies each page's own title, description, canonical, Open
   Graph, Twitter and JSON-LD; drop the shell's generic copies of those. */
const PAGE_HEAD = [
  /\s*<title>[\s\S]*?<\/title>/i,
  /\s*<meta\s+name="(?:description|keywords|robots|author)"[^>]*>/gi,
  /\s*<meta\s+property="og:[^"]*"[^>]*>/gi,
  /\s*<meta\s+name="twitter:[^"]*"[^>]*>/gi,
  /\s*<link\s+rel="canonical"[^>]*>/gi,
];

function page(html, helmet) {
  let head = '';
  if (helmet) {
    head = ['title', 'meta', 'link', 'script'].map((k) => helmet[k].toString()).filter(Boolean).join('\n    ');
  }
  let out = shell;
  if (head) {
    for (const rx of PAGE_HEAD) out = out.replace(rx, '');
    out = out.replace('</head>', `    ${head}\n  </head>`);
  }
  return out.replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
}

const outFile = (route, prefix = '') => join(dist, prefix, route === '/' ? '' : route, 'index.html');

let n = 0;
for (const [routes, prefix] of [[staticRoutes, ''], [apiRoutes, '_ssr']]) {
  for (const route of routes) {
    const { html, helmet } = await render(route);
    if (!html || html.length < 200) throw new Error(`prerender: ${route} rendered almost nothing`);
    const file = outFile(route, prefix);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page(html, helmet));
    n++;
  }
}
/* 404.html: the Not Found page (any unmatched path renders it). Vercel
   serves it with status 404 for every URL nothing else claims; the browser
   then hydrates the same NotFound route at the requested URL. */
{
  const { html, helmet } = await render('/__not-found__');
  writeFileSync(join(dist, '404.html'), page(html, helmet));
  n++;
}
console.log(`prerender: ${n} pages`);
if (!existsSync(join(dist, 'index.html'))) throw new Error('prerender: no index.html');
