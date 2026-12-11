// Static pages are prerendered to <route>/index.html; vercel.json must map
// every one of them there (else Vercel serves the shell and crawlers see an
// empty page), and must not capture routes that belong to the API.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { staticRoutes, apiRoutes } from '../src/data/prerenderRoutes.js';

const vercel = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
const rule = vercel.routes.find((r) => r.dest === '/$1/index.html');
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

describe('prerendered routes', () => {
  it('vercel.json maps every static route to its prerendered file', () => {
    const rx = new RegExp(rule.src);
    for (const route of staticRoutes.filter((r) => r !== '/')) {
      expect(rx.test(route), route).toBe(true);
      expect(rx.test(`${route}/`), `${route}/`).toBe(true);
    }
  });

  it('the rewrite leaves API-served pages alone', () => {
    const rx = new RegExp(rule.src);
    for (const route of apiRoutes) expect(rx.test(route), route).toBe(false);
  });

  it('unknown URLs fall back to the empty shell, not the prerendered home', () => {
    expect(vercel.routes.at(-1)).toEqual({ src: '/(.*)', dest: '/shell.html' });
  });

  it('every static page route in App.jsx is prerendered', () => {
    const paths = [...app.matchAll(/<Route path="([^"]+)" element=\{<PageTransition>/g)].map((m) => m[1]);
    const dynamic = paths.filter((p) => p.includes(':') || p === '*');
    const known = new Set([...staticRoutes, '/blog', '/case-studies']);
    for (const p of paths.filter((x) => !dynamic.includes(x))) expect(known.has(p), p).toBe(true);
  });
});
