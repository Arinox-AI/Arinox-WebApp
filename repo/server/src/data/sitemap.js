/**
 * Sitemap source of truth for the static pages.
 *
 * lastmod is the date the page's content last changed (last commit touching
 * its page component or data map), NOT the request date: a sitemap that says
 * "changed today" for every URL on every request teaches Google to ignore
 * lastmod. Bump a date when you change that page's copy or layout.
 *
 * The path list must match client/src/prerenderRoutes.js (STATIC_ROUTES), and
 * CASE_STUDY_SLUGS must match client/src/data/caseStudies.js (caseIndex);
 * server/tests/api.test.js fails if they drift.
 */
const STATIC_PAGES = [
  { path: '/', lastmod: '2026-11-27' },
  { path: '/commandcore', lastmod: '2026-11-27' },
  { path: '/case-studies', lastmod: '2026-11-27' },
  { path: '/industries', lastmod: '2026-11-27' },
  { path: '/industries/marketing', lastmod: '2026-12-03' },
  { path: '/industries/fashion-lifestyle', lastmod: '2026-11-27' },
  { path: '/industries/industrial', lastmod: '2026-11-27' },
  { path: '/industries/secure', lastmod: '2026-11-27' },
  { path: '/industries/digital-twin', lastmod: '2026-11-27' },
  { path: '/partners', lastmod: '2026-11-27' },
  { path: '/people', lastmod: '2026-11-27' },
  { path: '/get-started', lastmod: '2026-11-26' },
  { path: '/pricing', lastmod: '2026-11-27' },
  { path: '/blog', lastmod: '2026-11-27' },
  { path: '/careers', lastmod: '2026-11-27' },
  { path: '/privacy', lastmod: '2026-11-27' },
  { path: '/terms', lastmod: '2026-11-27' },
  { path: '/cookies', lastmod: '2026-11-27' },
];

/* Case-study detail pages (/case-studies/:slug), prerendered at build time. */
const CASE_STUDIES_LASTMOD = '2026-11-27';
const CASE_STUDY_SLUGS = [
  'one-cockpit-for-the-entire-bpo-floor', 'autonomous-tax-data-retrieval',
  'ai-powered-expense-management-agent', 'patient-triage-and-coordination',
  'claims-processing', 'knowledge-continuity', 'inventory-and-demand-forecasting',
  'predictive-maintenance', 'production-scheduling', 'enterprise-scale-data-intelligence',
  'situational-awareness', 'geospatial-and-sentinel-analysis',
  'logistics-and-asset-intelligence', 'drone-threat-detection-and-decision-support',
  'tender-intelligence-tiar', 'policy-and-knowledge-continuity', 'public-service-analytics',
  'demand-forecasting-and-replenishment', 'route-to-market-intelligence',
  'shelf-and-out-of-stock-detection', 'golden-record-and-enterprise-data-unification',
  'real-time-context-orchestration', 'call-and-interaction-intelligence',
  'incentive-and-payroll-intelligence', 'cctv-and-store-video-intelligence',
  'full-stack-ai-marketing-os', 'supply-chain-agent',
];

/* Blog posts in client/src/data/blogPosts.js (prerendered at build time);
   lastmod = publishedAt. Supabase-only posts are added to the sitemap at
   request time without a lastmod. */
const BLOG_POSTS = [
  { slug: 'aks-workshop-global-sovereign-ai', lastmod: '2025-11-09' },
  { slug: 'ansr-tech-workshop-agentic-ai-gcc', lastmod: '2025-07-04' },
  { slug: 'nvidia-workshop-h100-enterprise-ai', lastmod: '2025-06-26' },
  { slug: 'hitachi-shori-2026-industrial-ai', lastmod: '2026-05-07' },
  { slug: 'nvidia-inception-ai-summit-2025', lastmod: '2026-02-18' },
  { slug: 'langoor-arinox-sovereign-ai-launch', lastmod: '2026-05-09' },
  { slug: 'hitachi-systems-india-partnership', lastmod: '2026-05-21' },
  { slug: 'government-engagement-sovereign-ai-india', lastmod: '2026-04-23' },
  { slug: 'bharat-digital-summit-bdia', lastmod: '2026-05-28' },
  { slug: 'beyond-offshoring-ai-shoring', lastmod: '2025-05-01' },
  { slug: 'edge-to-core-ai', lastmod: '2025-04-20' },
  { slug: 'bpo-to-autonomous-ops', lastmod: '2025-04-10' },
];

/* Old paths that moved: permanent redirects (Vercel routes mirror this list). */
const LEGACY_REDIRECTS = {
  '/index.html': '/',
  '/solutions': '/commandcore',
  '/about': '/',
  '/company': '/',
  '/survey': '/get-started',
  '/pricing/discovery': '/get-started',
  '/industries/apparel': '/industries/fashion-lifestyle',
};

module.exports = { STATIC_PAGES, CASE_STUDY_SLUGS, CASE_STUDIES_LASTMOD, BLOG_POSTS, LEGACY_REDIRECTS };
