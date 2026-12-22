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
 *
 * `noindex: true` pages are still prerendered but left out of /sitemap.xml
 * (their page component passes `noindex` to <SEO>).
 */
const STATIC_PAGES = [
  { path: '/', lastmod: '2026-12-22' },
  { path: '/commandcore', lastmod: '2026-12-22' },
  { path: '/case-studies', lastmod: '2026-12-14' },
  { path: '/industries', lastmod: '2026-12-22' },
  { path: '/industries/marketing', lastmod: '2026-12-03' },
  { path: '/industries/fashion-lifestyle', lastmod: '2026-11-27' },
  { path: '/industries/industrial', lastmod: '2026-11-27' },
  { path: '/industries/construction', lastmod: '2026-12-11' },
  { path: '/industries/secure', lastmod: '2026-11-27' },
  { path: '/industries/digital-twin', lastmod: '2026-11-27' },
  { path: '/industry/bfsi', lastmod: '2026-12-22' },
  { path: '/industry/healthcare', lastmod: '2026-12-22' },
  { path: '/industry/manufacturing', lastmod: '2026-12-22' },
  { path: '/industry/defence', lastmod: '2026-12-22' },
  { path: '/industry/government', lastmod: '2026-12-22' },
  { path: '/industry/fmcg', lastmod: '2026-12-22' },
  { path: '/industry/retail', lastmod: '2026-12-22' },
  { path: '/infrastructure', lastmod: '2026-12-22' },
  { path: '/partners', lastmod: '2026-12-22' },
  { path: '/people', lastmod: '2026-12-22' },
  { path: '/get-started', lastmod: '2026-11-26' },
  { path: '/contact', lastmod: '2026-12-14' },
  { path: '/pricing', lastmod: '2026-11-27' },
  { path: '/blog', lastmod: '2026-11-27' },
  { path: '/careers', lastmod: '2026-12-22' },
  { path: '/privacy', lastmod: '2026-12-22', noindex: true },
  { path: '/terms', lastmod: '2026-11-27', noindex: true },
  { path: '/cookies', lastmod: '2026-12-22', noindex: true },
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
  { slug: 'what-is-sovereign-ai', lastmod: '2026-12-03', title: "What Is Sovereign AI, and Who Needs It?", excerpt: "Sovereign AI is AI that runs under your control: your infrastructure, your data and your rules, with nothing leaving your perimeter unless you decide it should. It matters most where data cannot leave, such as government, defence and banking." },
  { slug: 'air-gapped-vs-cloud-ai', lastmod: '2026-12-03', title: "Air-Gapped vs Cloud AI: How to Choose by Industry and Use Case", excerpt: "Choose air-gapped AI where data cannot leave the building, as in government and defence. Choose a private or public cloud where speed and scale matter more. With the right platform, your data stays under your control wherever it runs." },
  { slug: 'what-is-kogo-os', lastmod: '2026-12-03', title: "What Is KOGO OS? The Agentic Operating System Explained", excerpt: "KOGO OS is Arinox’s flagship agentic operating system. It sits between your infrastructure and your work, building AI agents, running them together, managing their memory and tools, and logging every action so each step stays auditable." },
  { slug: 'what-is-commandcore', lastmod: '2026-12-03', title: "What Is CommandCore? Agentic AI in a Box, Explained", excerpt: "CommandCore is Arinox’s sovereign AI appliance: a self-contained micro-datacenter that brings compute, models, agentic intelligence and governance inside your perimeter, fully air-gapped, from edge to datacenter." },
  { slug: 'uae-india-enterprise-ai-roundtable', lastmod: '2026-11-30', title: "Arinox AI – UAE-India – Enterprise AI Possibilities", excerpt: "Arinox AI facilitated the Interaction session at a UAE Embassy roundtable at IIM Bangalore's NSRCEL, ahead of the UAE-India Start-Up Series 2.0, and presented its views on enterprise AI transformation and KOGO OS." },
  { slug: 'aks-workshop-global-sovereign-ai', lastmod: '2025-11-09', title: "AKS Workshop Global: Sovereign AI for Kubernetes-Native Enterprises", excerpt: "Arinox AI joined global CIOs and cloud architects at the AKS Workshop Global to demonstrate how Kubernetes-native deployments can achieve full data sovereignty without giving up performance, with CommandCore™ as the on-premises AI layer." },
  { slug: 'ansr-tech-workshop-agentic-ai-gcc', lastmod: '2025-07-04', title: "ANSR Tech Workshop: Agentic AI Meets Global Capability Centre Operations", excerpt: "At the ANSR Tech Workshop in July, Arinox AI explored how agentic AI is changing the role of Global Capability Centres: from cost arbitrage hubs to autonomous intelligence factories." },
  { slug: 'nvidia-workshop-h100-enterprise-ai', lastmod: '2025-06-26', title: "NVIDIA Workshop: Unlocking H100 Performance for Enterprise Sovereign AI", excerpt: "Arinox AI partnered with NVIDIA to show how CommandCore runs real-time, on-premises AI inference on H100 GPU clusters: hyperscaler performance without hyperscaler dependency." },
  { slug: 'hitachi-shori-2026-industrial-ai', lastmod: '2026-05-07', title: "Hitachi Shori 2026: Industrial Intelligence at the Sovereign Edge", excerpt: "Arinox AI was featured at Hitachi Shori 2026, a gathering of industrial leaders, to present how sovereign AI and agentic automation are changing manufacturing, supply chain, and operational technology." },
  { slug: 'nvidia-inception-ai-summit-2025', lastmod: '2026-02-18', title: "NVIDIA Inception AI Summit: Arinox Showcases Sovereign AI to Indian Defence & Enterprises", excerpt: "At the NVIDIA Inception AI Summit, Arinox AI stood alongside India's defence leadership and enterprise innovators to show how CommandCore brings frontier AI to the country's most security-sensitive environments." },
  { slug: 'langoor-arinox-sovereign-ai-launch', lastmod: '2026-05-09', title: "Langoor & Arinox Launch Sovereign AI: Marketing Transforms Into Autonomous Execution", excerpt: "On AIM's Front Page, Langoor and Arinox AI announced the joint launch of a sovereign AI platform built for marketing intelligence. It turns campaign strategy into autonomous, on-premises AI execution, with no token leaving the enterprise." },
  { slug: 'hitachi-systems-india-partnership', lastmod: '2026-05-21', title: "Hitachi Systems India: Expanding the Sovereign AI SI Network", excerpt: "Arinox AI formalised a partnership with Hitachi Systems India, extending CommandCore™ sovereign AI deployments into manufacturing, logistics, and government enterprise sectors through one of India's most trusted system integration networks." },
  { slug: 'government-engagement-sovereign-ai-india', lastmod: '2026-04-23', title: "Government Engagement: Sovereign AI Briefing for India's Public Sector", excerpt: "Arinox AI engaged senior officials from India's central and state government agencies to present CommandCore™ as a sovereign AI platform for public sector digital transformation, with full data localisation, on-premises deployment, and compliance-ready agent governance." },
  { slug: 'bharat-digital-summit-bdia', lastmod: '2026-05-28', title: "Bharat Digital Summit: Arinox at BDIA's Foundation Forum for India's Digital Future", excerpt: "Arinox AI joined India's leading technologists, policymakers, and enterprise leaders at the Bharat Digital Summit (BDIA's Foundation Forum), contributing to the roadmap for India's sovereign digital infrastructure and AI-first public services." },
  { slug: 'beyond-offshoring-ai-shoring', lastmod: '2025-05-01', title: "Beyond Offshoring: The Macroeconomics of AI-Shoring", excerpt: "Why CFOs will reclassify cloud savings as growth CAPEX, and how the 30-30-30 loop turns theory into cashflow in 90 days." },
  { slug: 'edge-to-core-ai', lastmod: '2025-04-20', title: "Edge-to-Core AI: Turning On-Prem HPC Into a Profit Center", excerpt: "Inside a Tier-1 bank that flipped its dormant DGX cluster into an agent farm and paid off hardware amortisation two quarters early." },
  { slug: 'bpo-to-autonomous-ops', lastmod: '2025-04-10', title: "From BPO to Autonomous Ops: Building an Agent Factory", excerpt: "A step-by-step walkthrough of how Coforge cut Tier 2 ticket resolution time by 40% by roboshoring processes back to on-prem KOGO agents." },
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
  '/contactus': '/contact',
  '/contact-us': '/contact',
};

module.exports = { STATIC_PAGES, CASE_STUDY_SLUGS, CASE_STUDIES_LASTMOD, BLOG_POSTS, LEGACY_REDIRECTS };
