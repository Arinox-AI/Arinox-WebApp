# Arinox AI website

The marketing site for Arinox AI (www.arinox.ai): a React + Vite client and an Express server, deployed on Vercel.

## Layout

| Path | What it is |
| --- | --- |
| `client/` | React 18 + Vite + Tailwind single-page app |
| `client/src/pages/` | one file per page |
| `client/src/data/` | all page copy and figures (edit content here, not in the pages) |
| `client/scripts/build-llms.mjs` | generates `client/public/llms.txt` before every build |
| `server/` | Express API: forms, booking, blog, chatbot, and the SEO endpoints |
| `api/index.js` | Vercel serverless entry; exports the Express app |
| `vercel.json` | routing: static files from the CDN, SEO routes and `/api/*` to the server |

## Commands

Run from the repository root.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run check
```

`dev` starts the client (port 5173) and the server together. `check` runs lint, every test (`vitest`) and the production build. Server settings go in `server/.env`; copy `server/.env.example` for the list.

## Pages

| URL | Page | Data |
| --- | --- | --- |
| `/` | Home | `data/site.js` |
| `/commandcore` | CommandCore appliance | `data/commandcore.js` |
| `/industries` | All products | `data/industries.js` |
| `/industries/marketing`, `/fashion-lifestyle`, `/industrial`, `/construction`, `/secure`, `/digital-twin` | Product suites | `data/*Suite.js` |
| `/case-studies` | Industries & case studies index | `data/caseStudies.js` |
| `/industry/:id` | One industry with all its cases (`bfsi`, `healthcare`, `manufacturing`, `defence`, `government`, `fmcg`, `retail`) | `data/caseStudies.js` + `data/industryProfiles.js` |
| `/case-studies/:slug` | One case study | `data/caseStudies.js` |
| `/pricing` | Pricing | `data/pricing.js` |
| `/get-started` | Client intake | `data/inquiries.js` |
| `/people`, `/partners`, `/careers`, `/blog`, `/contact` | Company pages | `data/site.js`, `data/careers.js`, `data/blogPosts.js` |

### Industries

- **Menu:** "Industries" in the main nav opens a wide panel listing every industry. Its links are always in the HTML (CSS shows and hides the panel), so crawlers can follow them.
- **Index:** `/case-studies` lists each industry with every case title. Each title links to its case page, and each industry links to its own page.
- **Industry page:** `/industry/:id` shows the headline figures, a grid of its deployments, and every case in full.
- **Content rule:** the cases, metrics and their provenance live in `data/caseStudies.js`. `data/industryProfiles.js` holds only each industry's headline, menu line and summary. Every claim in it must be stated in that industry's case data.
- **Figures:** every figure carries a `basis` (client outcome, earlier figure, platform capability, benchmark, on request), and the pages always show it.
- **Specialist agents:** this sector is a product family, not an industry. It has no industry page and is listed on `/case-studies` only.

## SEO

- **Sitemap:** `/sitemap.xml` is built by the server (`server/src/app.js`). It lists every static page, the 7 industry pages and published blog posts.
- **Robots:** `/robots.txt` allows all crawlers and points to the sitemap and `llms.txt`.
- **Meta shells:** the site renders in the browser, so the server rewrites `<head>` for crawlers that don't run JavaScript. It does this for `/blog`, `/blog/:slug`, `/case-studies`, `/case-studies/:slug` and `/industry/:id` (`server/src/controllers/seoController.js`, `server/src/services/metaShell.js`).
- **Industry descriptions:** the server keeps a copy of each industry's summary in `seoController.js`. When you change a summary in `data/industryProfiles.js`, change it there too.
- **Per-page tags:** `client/src/components/ui/SEO.jsx` sets title, description, canonical, Open Graph and JSON-LD in the browser.

## GEO (AI answer engines)

- **`/llms.txt`:** a plain-text summary of the site, with every product, industry, case outcome and key page, each with its URL. It is generated from the data files by `client/scripts/build-llms.mjs`, which runs before every build. Don't edit `client/public/llms.txt` by hand. To regenerate it without a full build:

```bash
npm run build:llms -w client
```

- **Structured data:** industry pages publish a `WebPage` with a breadcrumb and an `ItemList` of their cases. The `/case-studies` index publishes a `CollectionPage` with an `ItemList` of the industries.
- **Figures:** figures carry their basis in `llms.txt` and on the pages, so answer engines don't present an earlier or benchmark figure as a client result.

## Deploy

Vercel builds the client (`npm run build`, which also generates `llms.txt`) and serves `client/dist` from its CDN. `vercel.json` sends `/api/*`, the sitemap, robots, RSS, `/blog`, `/case-studies` and `/industry/*` to the serverless function in `api/index.js`.
