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

// Canonical origin used in SEO output (sitemap, robots, RSS, meta shells),
// shared with the serverless controllers via utils/seoOrigin.
const { seoOrigin } = require('./utils/seoOrigin');

// Digest-limbo routes (below) like /sitemap.xml stay non-HTML; these are the
// HTML meta shells social crawlers parse for blog deep links.
const seo = require('./controllers/seoController');
app.get('/blog', seo.blogIndex);
app.get('/blog/:slug', seo.blogSlug);
app.get('/case-studies', seo.caseStudiesIndex);
app.get('/case-studies/:slug', seo.caseStudySlug);
app.get('/industry/:id', seo.industrySlug);
app.get('/rss.xml', seo.blogRss);

// Sitemap XML (SEO) - static page URLs + published blog slugs (best effort).
app.get('/sitemap.xml', async (req, res) => {
  const base = seoOrigin();
  const lastmod = new Date().toISOString().split('T')[0];
  const pages = ['', '/commandcore', '/case-studies', '/industry/bfsi', '/industry/healthcare', '/industry/manufacturing', '/industry/defence', '/industry/government', '/industry/fmcg', '/industry/retail', '/industries', '/industries/marketing', '/industries/fashion-lifestyle', '/industries/industrial', '/industries/construction', '/industries/secure', '/industries/digital-twin', '/partners', '/people', '/get-started', '/pricing', '/blog', '/careers', '/contact', '/privacy', '/terms'];
  let blogSlugs = [];
  try {
    blogSlugs = await seo.publishedSlugs();
  } catch { blogSlugs = []; } // DB unavailable → static pages only
  const url = (p, priority) => `  <url><loc>${base}${p}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => url(p, p === '' ? '1.0' : '0.8')).join('\n')}
${blogSlugs.map((s) => url(`/blog/${s}`, '0.6')).join('\n')}
</urlset>`;
  res.header('Content-Type', 'application/xml').send(xml);
});

// AI crawlers named explicitly so they are welcome for both AI search and
// training. A crawler that matches a named group ignores `User-agent: *`, so
// each group must carry its own rules.
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',          // OpenAI
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai', // Anthropic
  'PerplexityBot', 'Perplexity-User',                  // Perplexity
  'Google-Extended', 'GoogleOther',                    // Google (Gemini / AI)
  'Applebot', 'Applebot-Extended',                     // Apple Intelligence
  'Amazonbot',                                         // Amazon
  'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'FacebookBot', // Meta
  'Bingbot',                                           // Microsoft Copilot
  'CCBot',                                             // Common Crawl
  'cohere-ai', 'cohere-training-data-crawler',         // Cohere
  'MistralAI-User',                                    // Mistral
  'DuckAssistBot',                                     // DuckDuckGo
  'YouBot',                                            // You.com
];

app.get('/robots.txt', (req, res) => {
  const base = seoOrigin();
  const aiGroups = AI_BOTS.map((ua) => `User-agent: ${ua}\nAllow: /\n`).join('\n');
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\n\n` +
    `# AI search and training crawlers: explicitly allowed\n${aiGroups}\n` +
    `# Plain-text site summary for AI answer engines\n# ${base}/llms.txt\n\n` +
    `Sitemap: ${base}/sitemap.xml\n`
  );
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

  // Legacy URLs: real redirects (mirrors vercel.json and App.jsx's <Navigate>s).
  const LEGACY = {
    '/pricing/discovery': '/get-started', '/survey': '/get-started',
    '/industries/apparel': '/industries/fashion-lifestyle', '/solutions': '/commandcore',
    '/about': '/', '/company': '/',
  };
  app.get(Object.keys(LEGACY), (req, res) => res.redirect(308, LEGACY[req.path.replace(/\/+$/, '')]));

  app.get('*', (req, res, next) => {
    // API paths are never the SPA - let them fall through to the JSON 404
    // handler instead of serving index.html.
    if (req.path.startsWith('/api/')) return next();
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    // Prerendered page for this path if there is one; anything else is a
    // real 404 with the prerendered Not Found page (mirrors vercel.json).
    const rel = req.path.replace(/\/+$/, '');
    const pre = /^(\/[a-z0-9-]+)+$/i.test(rel) ? path.join(clientBuild, rel, 'index.html') : null;
    if (pre && fs.existsSync(pre)) return res.sendFile(pre);
    const notFound = path.join(clientBuild, '404.html');
    res.status(404).sendFile(fs.existsSync(notFound) ? notFound : path.join(clientBuild, 'shell.html'));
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
