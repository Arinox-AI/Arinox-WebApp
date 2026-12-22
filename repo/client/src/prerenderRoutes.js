/* Routes written to static HTML at build time (scripts/prerender.mjs).
   Every indexable route that is pure client data, including the blog posts
   in data/blogPosts.js; Supabase-only posts stay on the server meta shell. The sitemap list in
   server/src/data/sitemap.js must match this one (server test guards it). */
import { caseIndex } from './data/caseStudies';
import { blogPosts } from './data/blogPosts';

export const STATIC_ROUTES = [
  '/', '/commandcore', '/case-studies', '/industries',
  '/industries/marketing', '/industries/fashion-lifestyle', '/industries/industrial',
  '/industries/construction', '/industries/secure', '/industries/digital-twin',
  '/industry/bfsi', '/industry/healthcare', '/industry/manufacturing', '/industry/defence',
  '/industry/government', '/industry/fmcg', '/industry/retail',
  '/infrastructure', '/partners', '/people', '/get-started', '/contact', '/pricing', '/blog', '/careers',
  '/privacy', '/terms', '/cookies',
];

export const CASE_STUDY_ROUTES = caseIndex.map((c) => `/case-studies/${c.slug}`);

/* Posts in the local data map; posts that exist only in Supabase keep the
   server meta shell. */
export const BLOG_ROUTES = blogPosts.map((p) => `/blog/${p.slug}`);

/* A path no route matches, rendered as dist/404.html. */
export const NOT_FOUND_ROUTE = '/__not-found__';
