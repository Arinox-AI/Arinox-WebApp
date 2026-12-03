/* Routes written to static HTML at build time (scripts/prerender.mjs).
   Every indexable route that is pure client data; blog posts stay on the
   server meta shell (Supabase-backed). The sitemap list in
   server/src/data/sitemap.js must match this one (server test guards it). */
import { caseIndex } from './data/caseStudies';

export const STATIC_ROUTES = [
  '/', '/commandcore', '/case-studies', '/industries',
  '/industries/marketing', '/industries/fashion-lifestyle', '/industries/industrial',
  '/industries/secure', '/industries/digital-twin',
  '/partners', '/people', '/get-started', '/pricing', '/blog', '/careers',
  '/privacy', '/terms', '/cookies',
];

export const CASE_STUDY_ROUTES = caseIndex.map((c) => `/case-studies/${c.slug}`);

/* A path no route matches, rendered as dist/404.html. */
export const NOT_FOUND_ROUTE = '/__not-found__';
