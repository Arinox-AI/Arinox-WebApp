// Server smoke tests — no DB, no SMTP, no Groq. These endpoints must work
// with zero external services so they double as a "is the server alive" gate.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import request from 'supertest';

// Load the Express app with native CJS semantics so `require.main === module`
// stays false and app.js never starts listening inside the test process.
const require = createRequire(import.meta.url);
const app = require('../src/app.js');

describe('liveness', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('SEO endpoints', () => {
  it('GET /sitemap.xml lists pages under the canonical origin', async () => {
    const res = await request(app).get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/xml/);
    expect(res.text).toContain('<?xml');
    expect(res.text).toContain('https://www.arinox.ai');
    expect(res.text).toContain('/case-studies');
    expect(res.text).toContain('/industries/marketing');
    expect(res.text).toContain('/industries/fashion-lifestyle');
    expect(res.text).toContain('/industries/industrial');
    expect(res.text).toContain('/industries/secure');
    expect(res.text).toContain('/industries/digital-twin');
    expect(res.text).toContain('/industry/defence');
    expect(res.text).toContain('/industry/retail');
    expect(res.text).not.toContain('/privacy');
    expect(res.text).not.toContain('/terms');
    expect(res.text).not.toContain('/cookies');
  });

  it('GET /contact is a page, not a redirect', async () => {
    const res = await request(app).get('/contact');
    expect(res.status).toBe(200);
    expect(res.text).toContain('rel="canonical" href="https://www.arinox.ai/contact"');
  });

  it('GET /robots.txt points at the canonical sitemap', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.text).toContain('User-agent: *');
    expect(res.text).toContain('User-agent: GPTBot\nAllow: /\nDisallow: /api/');
    expect(res.text).toContain('User-agent: ClaudeBot\nAllow: /\nDisallow: /api/');
    expect(res.text).toContain('Sitemap: https://www.arinox.ai/sitemap.xml');
    expect(res.text).toContain('/llms.txt');
  });

  it('serves a self-referencing canonical in the first HTML for every static page', async () => {
    const paths = [
      '/', '/commandcore', '/case-studies', '/industries',
      '/industries/marketing', '/industries/fashion-lifestyle',
      '/industries/industrial', '/industries/secure', '/industries/digital-twin',
      '/partners', '/people', '/get-started', '/pricing', '/careers', '/infrastructure',
    ];
    for (const path of paths) {
      const res = await request(app).get(path);
      expect(res.status, path).toBe(200);
      const canonical = `https://www.arinox.ai${path}`;
      expect(res.text, path).toContain(`rel="canonical" href="${canonical}"`);
    }
  });
});

describe('error handling', () => {
  it('unknown routes return JSON 404', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });

  it('DB-backed endpoints degrade gracefully when Supabase is unconfigured', async () => {
    const res = await request(app).get('/api/v1/blog');
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
  });
});

describe('blog SEO surfaces', () => {
  it('GET /blog serves an HTML shell with blog metas and canonical', async () => {
    const res = await request(app).get('/blog');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('<title>Blog | Arinox AI</title>');
    expect(res.text).toContain('rel="canonical" href="https://www.arinox.ai/blog"');
  });

  it('GET /blog/:slug falls back to blog-index metas for unknown slugs', async () => {
    const res = await request(app).get('/blog/not-a-real-post');
    expect(res.status).toBe(200);
    expect(res.text).toContain('property="og:url" content="https://www.arinox.ai/blog"');
  });

  it('GET /rss.xml returns a valid RSS channel', async () => {
    const res = await request(app).get('/rss.xml');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/rss/);
    expect(res.text).toContain('<title>Arinox AI Blog</title>');
  });

  it('GET /case-studies/:slug serves the deep canonical in the shell', async () => {
    const res = await request(app).get('/case-studies/situational-awareness');
    expect(res.status).toBe(200);
    expect(res.text).toContain('rel="canonical" href="https://www.arinox.ai/case-studies/situational-awareness"');
  });

  it('GET /case-studies serves the industries index shell with an ItemList', async () => {
    const res = await request(app).get('/case-studies');
    expect(res.status).toBe(200);
    expect(res.text).toContain('rel="canonical" href="https://www.arinox.ai/case-studies"');
    expect(res.text).toContain('ItemList');
    expect(res.text).toContain('https://www.arinox.ai/industry/retail');
  });

  it('GET /industry/:id serves per-industry metas and a canonical in the shell', async () => {
    const res = await request(app).get('/industry/defence');
    expect(res.status).toBe(200);
    expect(res.text).toContain('rel="canonical" href="https://www.arinox.ai/industry/defence"');
    expect(res.text).toContain('Private AI for Defence');
  });

  it('GET /industry/:unknown falls back to the case-studies canonical', async () => {
    const res = await request(app).get('/industry/nope');
    expect(res.status).toBe(200);
    expect(res.text).toContain('rel="canonical" href="https://www.arinox.ai/case-studies"');
  });

  it('GET /sitemap.xml still lists static pages when Supabase is unconfigured', async () => {
    const res = await request(app).get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.text).toContain('<loc>https://www.arinox.ai/</loc>');
    expect(res.text).toContain('/blog</loc>');
  });
});

describe('sitemap quality', () => {
  it('uses content dates for lastmod, never the request date, and drops ignored tags', async () => {
    const res = await request(app).get('/sitemap.xml');
    const dates = [...res.text.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    expect(dates.length).toBeGreaterThan(18);
    for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // Every lastmod comes from data/sitemap.js, so no date may lie in the future.
    const today = new Date().toISOString().slice(0, 10);
    for (const d of dates) expect(d <= today, d).toBe(true);
    expect(res.text).not.toContain('<changefreq>');
    expect(res.text).not.toContain('<priority>');
  });

  it('lists every prerendered route and case study (matches the client route lists)', async () => {
    const { STATIC_ROUTES, CASE_STUDY_ROUTES, BLOG_ROUTES } = await import('../../client/src/prerenderRoutes.js');
    const { blogPosts } = await import('../../client/src/data/blogPosts.js');
    const { STATIC_PAGES, CASE_STUDY_SLUGS, BLOG_POSTS } = require('../src/data/sitemap.js');
    expect(STATIC_PAGES.map((p) => p.path)).toEqual(STATIC_ROUTES);
    expect(CASE_STUDY_SLUGS.map((s) => `/case-studies/${s}`)).toEqual(CASE_STUDY_ROUTES);
    expect(BLOG_POSTS.map((p) => `/blog/${p.slug}`)).toEqual(BLOG_ROUTES);
    // A post's sitemap date is its publish date.
    expect(BLOG_POSTS.map((p) => p.lastmod)).toEqual(blogPosts.map((p) => p.publishedAt));
    // The RSS feed reads title/excerpt from the server list: keep it in step.
    expect(BLOG_POSTS.map((p) => [p.title, p.excerpt])).toEqual(blogPosts.map((p) => [p.title, p.excerpt]));
    const rss = await request(app).get('/rss.xml');
    expect(rss.text.match(/<item>/g)?.length).toBe(BLOG_POSTS.length);
    const res = await request(app).get('/sitemap.xml');
    const hidden = STATIC_PAGES.filter((p) => p.noindex).map((p) => p.path);
    for (const route of [...STATIC_ROUTES.filter((r) => !hidden.includes(r)), ...CASE_STUDY_ROUTES, ...BLOG_ROUTES]) {
      const loc = route === '/' ? 'https://www.arinox.ai/' : `https://www.arinox.ai${route}`;
      expect(res.text, route).toContain(`<loc>${loc}</loc>`);
    }
  });
});

describe('redirects and prerendered pages', () => {
  it('legacy paths answer with a permanent 308 redirect', async () => {
    const cases = {
      '/solutions': '/commandcore',
      '/about': '/',
      '/survey': '/get-started',
      '/pricing/discovery': '/get-started',
      '/industries/apparel': '/industries/fashion-lifestyle',
      '/contactus': '/contact',
      '/contact-us': '/contact',
    };
    for (const [from, to] of Object.entries(cases)) {
      const res = await request(app).get(from);
      expect(res.status, from).toBe(308);
      expect(res.headers.location, from).toBe(to);
    }
  });

  it('unknown case-study slugs are a real 404, never an indexable shell', async () => {
    const res = await request(app).get('/case-studies/not-a-real-case');
    expect(res.status).toBe(404);
    expect(res.text).not.toContain('rel="canonical" href="https://www.arinox.ai/case-studies/not-a-real-case"');
  });

  it('a trailing slash 308s to the one canonical URL and keeps the query', async () => {
    const res = await request(app).get('/pricing/?utm_source=x');
    expect(res.status).toBe(308);
    expect(res.headers.location).toBe('/pricing?utm_source=x');
    const api = await request(app).get('/api/v1/does-not-exist/');
    expect(api.status).toBe(404); // API paths are never redirected
  });

  it('serves a build-time prerendered page when one exists, and never outside the build dir', async () => {
    const fs = require('node:fs');
    const os = require('node:os');
    const path = require('node:path');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prerender-'));
    fs.mkdirSync(path.join(dir, 'pricing'));
    fs.writeFileSync(path.join(dir, 'pricing', 'index.html'), '<html><body><h1>Prerendered pricing</h1></body></html>');
    process.env.PRERENDER_DIR = dir;
    try {
      const hit = await request(app).get('/pricing');
      expect(hit.status).toBe(200);
      expect(hit.text).toContain('Prerendered pricing');
      // No prerendered file: the canonical meta shell still answers.
      const miss = await request(app).get('/careers');
      expect(miss.text).toContain('rel="canonical" href="https://www.arinox.ai/careers"');
      // Traversal-shaped paths never map to files.
      const odd = await request(app).get('/..%2f..%2fetc');
      expect(odd.text).not.toContain('Prerendered pricing');
    } finally {
      delete process.env.PRERENDER_DIR;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('meta-shell tags stay Helmet-managed so the client never duplicates them', async () => {
    const { injectMeta } = require('../src/services/metaShell.js');
    const shell = '<head><title>x</title><meta data-rh="true" name="description" content="old" /><link data-rh="true" rel="canonical" href="/" /></head>';
    const out = injectMeta(shell, { title: 'T', description: 'New $& desc', canonical: 'https://www.arinox.ai/blog', image: '', type: 'website' });
    expect(out).toContain('<meta data-rh="true" name="description" content="New $&amp; desc" />');
    expect(out).toContain('<link data-rh="true" rel="canonical" href="https://www.arinox.ai/blog" />');
    expect(out.match(/name="description"/g)).toHaveLength(1);
  });
});

describe('spam screens (humans middleware)', () => {
  it('POST /api/v1/contact swallows honeypot submissions silently', async () => {
    const res = await request(app)
      .post('/api/v1/contact')
      .send({ name: 'Bot', email: 'bot@example.com', message: 'spam', website: 'junk' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/v1/leads swallows honeypot submissions silently', async () => {
    const res = await request(app)
      .post('/api/v1/leads')
      .send({ name: 'Bot', email: 'bot@example.com', website: 'http://spam.example' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('rejected Turnstile tokens return 403 and stop the flow', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ success: false }) })));
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    try {
      const res = await request(app)
        .post('/api/v1/contact')
        .send({ name: 'Actor', email: 'a@example.com', message: 'hey', turnstileToken: 'tok' });
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    } finally {
      delete process.env.TURNSTILE_SECRET_KEY;
      vi.unstubAllGlobals();
    }
  });

  it('accepted Turnstile tokens let the flow continue (until the DB layer)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ success: true }) })));
    process.env.TURNSTILE_SECRET_KEY = 'test-secret';
    try {
      const res = await request(app)
        .post('/api/v1/contact')
        .send({ name: 'Human', email: 'human@example.com', message: 'hey', turnstileToken: 'tok' });
      // Hermetic: Supabase is unconfigured, so the DB write decides the status —
      // what matters is that the human screen did NOT reject it.
      expect([201, 500]).toContain(res.status);
      expect(res.body.message).not.toContain('human check');
    } finally {
      delete process.env.TURNSTILE_SECRET_KEY;
      vi.unstubAllGlobals();
    }
  });
});

describe('CORS', () => {
  it('allows the dev client origin', async () => {
    const res = await request(app).get('/health').set('Origin', 'http://localhost:5173');
    expect(res.status).toBe(200);
  });

  it('blocks foreign origins', async () => {
    const res = await request(app).get('/health').set('Origin', 'https://evil.example');
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Cross-origin request blocked.');
  });
});

describe('consent audit endpoint', () => {
  it('POST /api/v1/consent accepts a valid record (204) and rejects junk (400)', async () => {
    const ok = await request(app).post('/api/v1/consent').send({ version: '2026-11-27', timestamp: new Date().toISOString(), source: 'banner', preferences: { functional: false, analytics: true } });
    expect(ok.status).toBe(204);
    const bad = await request(app).post('/api/v1/consent').send({ version: '', source: 'evil', preferences: {} });
    expect(bad.status).toBe(400);
  });
});

describe('site health reports', () => {
  const send = (body, path = '', type = 'application/json') => request(app).post(`/api/v1/reports${path}`).set('Content-Type', type).send(typeof body === 'string' ? body : JSON.stringify(body));

  it('takes errors, speed figures and blocked content (204), and refuses junk (400)', async () => {
    expect((await send({ kind: 'error', path: '/pricing', message: 'boom', stack: 'at x' })).status).toBe(204);
    expect((await send({ kind: 'speed', path: '/', lcp: 900, cls: 0.01, inp: null, small: true })).status).toBe(204);
    expect((await send({ 'csp-report': { 'document-uri': 'https://www.arinox.ai/', 'blocked-uri': 'https://evil.example/x.js', 'violated-directive': 'script-src' } }, '/blocked', 'application/csp-report')).status).toBe(204);
    expect((await send([{ type: 'csp-violation', body: { documentURL: 'https://www.arinox.ai/', blockedURL: 'inline', effectiveDirective: 'script-src' } }], '/blocked', 'application/reports+json')).status).toBe(204);
    expect((await send({ kind: 'speed', path: '/', lcp: 'fast' })).status).toBe(400);
    expect((await send({ kind: 'error', path: 'javascript:1', message: 'x' })).status).toBe(400);
  });
});
