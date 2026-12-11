require('dotenv').config();
const express = require('express');
const http = require('http');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./models');
const { verifyMailer } = require('./utils/mailer');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);

// DB + email
connectDB();
verifyMailer();

// Security & middleware
// Behind Vercel's proxy: trust one hop so req.ip (and the rate limiters keyed
// on it) is the visitor's address, not the proxy's.
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? [
      // The server serves its own frontend, so requests can carry either the
      // apex or www origin depending on which host the user visited.
      'https://arinox.ai', 'https://www.arinox.ai',
      process.env.CLIENT_URL,
    ].filter(Boolean)
  : [
      'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175',
      'http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://127.0.0.1:5175',
      process.env.CLIENT_URL,
    ].filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    // Vercel preview deployments for this project get *.vercel.app origins - 
    // allow ONLY our project's previews (arinox-website-*), not any Vercel app.
    if (!origin || allowedOrigins.includes(origin) || /^https:\/\/arinox-website(?:-[\w-]+)?\.vercel\.app$/.test(origin)) {
      return cb(null, true);
    }
    // CORS abuse is a client error, not an infrastructure failure - 403 with
    // a client-safe message (the handler hides 5xx messages by design).
    const err = new Error('Cross-origin request blocked.');
    err.statusCode = 403;
    cb(err);
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.options('*', cors()); // pre-flight for all routes
app.use(express.json({ limit: '10kb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: process.env.NODE_ENV === 'development' ? 2000 : 100, message: 'Too many requests.' });
app.use('/api', limiter);

// Routes
app.use('/api/v1/blog', require('./routes/blog'));
app.use('/api/v1/case-studies', require('./routes/caseStudies'));
app.use('/api/v1/careers', require('./routes/careers'));
app.use('/api/v1/inquiries', require('./routes/inquiries'));
// Legacy aliases of the unified intake - kept so old links and the
// Price Discovery wizard keep working while they move to /api/v1/inquiries.
app.use('/api/v1/contact', require('./routes/contact'));
app.use('/api/v1/leads', require('./routes/leads'));
app.use('/api/v1/booking', require('./routes/booking'));
app.use('/api/v1/consent', require('./routes/consent'));

// Canonical origin used in SEO output (sitemap, robots, RSS, meta shells),
// shared with the serverless controllers via utils/seoOrigin.
const { seoOrigin } = require('./utils/seoOrigin');

// Digest-limbo routes (below) like /sitemap.xml stay non-HTML; these are the
// HTML meta shells social crawlers parse for blog deep links.
const seo = require('./controllers/seoController');
const { STATIC_PAGES, CASE_STUDY_SLUGS, CASE_STUDIES_LASTMOD, BLOG_POSTS, LEGACY_REDIRECTS } = require('./data/sitemap');

// Moved pages answer with a permanent redirect (vercel.json mirrors this).
app.get(Object.keys(LEGACY_REDIRECTS), (req, res) => res.redirect(308, LEGACY_REDIRECTS[req.path]));
// /contact is not a page: 308 to /get-started with the query rewritten.
const { contactRedirectTarget } = require('./utils/contactRedirect');
app.get('/contact', (req, res) => {
  res.redirect(308, contactRedirectTarget(req.originalUrl.slice(req.path.length)));
});
// One URL per page: /pricing/ -> /pricing (query string kept).
app.get(/^\/(?!api\/).+\/$/, (req, res) => {
  const qs = req.originalUrl.slice(req.path.length);
  res.redirect(308, req.path.replace(/\/+$/, '') + qs);
});
// Build-time prerendered pages (client/dist/<route>/index.html) come first;
// the meta-shell handlers below cover anything without a prerendered file.
app.get('*', seo.prerendered);

app.get('/blog', seo.blogIndex);
app.get('/blog/:slug', seo.blogSlug);
app.get('/case-studies', seo.caseStudiesIndex);
app.get('/case-studies/:slug', seo.caseStudySlug);
app.get('/industry/:id', seo.industrySlug);
app.get('/rss.xml', seo.blogRss);

// Indexable SPA routes need server-side canonicals as well as the client-side
// Helmet tags. This serves correct first-response metadata to non-JS crawlers.
app.get([
  '/', '/commandcore', '/case-studies', '/industries',
  '/industries/marketing', '/industries/fashion-lifestyle',
  '/industries/industrial', '/industries/construction', '/industries/secure', '/industries/digital-twin',
  '/partners', '/people', '/get-started', '/pricing', '/careers',
  '/privacy', '/terms', '/cookies',
], seo.staticPage);

// Sitemap XML (SEO) - static page URLs + published blog slugs (best effort).
app.get('/sitemap.xml', async (req, res) => {
  const base = seoOrigin();
  let blogSlugs = [];
  try {
    blogSlugs = await seo.publishedSlugs();
  } catch { blogSlugs = []; } // DB unavailable → static pages only
  // lastmod = when the page content last changed (data/sitemap.js), never the
  // request date. Blog posts carry none until the table exposes an update date.
  const url = (p, lastmod) => `  <url><loc>${base}${p}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${STATIC_PAGES.map((p) => url(p.path, p.lastmod)).join('\n')}
${CASE_STUDY_SLUGS.map((slug) => url(`/case-studies/${slug}`, CASE_STUDIES_LASTMOD)).join('\n')}
${BLOG_POSTS.map((p) => url(`/blog/${p.slug}`, p.lastmod)).join('\n')}
${blogSlugs.filter((slug) => !BLOG_POSTS.some((p) => p.slug === slug)).map((slug) => url(`/blog/${slug}`)).join('\n')}
</urlset>`;
  res.header('Content-Type', 'application/xml').send(xml);
});

app.get('/robots.txt', (req, res) => {
  const base = seoOrigin();
  res.type('text/plain').send(`# Arinox AI permits public-site discovery by search and AI crawlers.\n# Plain-text site summary for AI answer engines: ${base}/llms.txt\n\nUser-agent: *\nAllow: /\nDisallow: /api/\n\n# OpenAI: ChatGPT search and foundation-model crawling.\nUser-agent: OAI-SearchBot\nAllow: /\nDisallow: /api/\n\nUser-agent: GPTBot\nAllow: /\nDisallow: /api/\n\n# Anthropic: public-web search and Claude crawling.\nUser-agent: Claude-SearchBot\nAllow: /\nDisallow: /api/\n\nUser-agent: ClaudeBot\nAllow: /\nDisallow: /api/\n\n# Perplexity: answer-engine search crawler.\nUser-agent: PerplexityBot\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
});

app.get('/health', (req, res) => res.json({ status: 'ok', env: process.env.NODE_ENV }));

// Serve React build in production
if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  const fs = require('fs');
  const clientBuild = path.join(__dirname, '../../client/dist');

  if (fs.existsSync(clientBuild)) {

  // Cache versioned assets (hashes in filenames) aggressively
  app.use('/assets', express.static(path.join(clientBuild, 'assets'), {
    maxAge: '365d',
    immutable: true,
  }));

  // Public directory (logos, industries, etc.) with short cache
  app.use(express.static(clientBuild, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      } else if (!filePath.includes('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  }));

  app.get('*', (req, res, next) => {
    // API paths are never the SPA - let them fall through to the JSON 404
    // handler instead of serving HTML.
    if (req.path.startsWith('/api/')) return next();
    // Anything else is not a page: the prerendered NotFound with a real 404.
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(404).sendFile(path.join(clientBuild, '404.html'));
  });
  }
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

// Vercel serverless: export the app and let the platform handle listening.
// Run directly (node src/app.js) → start the HTTP server as before.
if (require.main === module) {
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
