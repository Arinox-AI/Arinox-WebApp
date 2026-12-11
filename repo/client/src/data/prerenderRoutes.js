/* Every URL prerendered to static HTML at build (scripts/prerender.mjs).
   staticRoutes: served by Vercel from the filesystem; vercel.json maps each
   one to its <route>/index.html (tests/prerenderRoutes.test.js keeps that
   rule in step with this list). apiRoutes: Vercel sends these to the API,
   whose metaShell serves dist/_ssr/<route>/index.html. Blog posts that only
   exist in the database are not known at build and keep the meta-only shell.
   Add a page to App.jsx's routes -> add it here. */
import { blogPosts } from './blogPosts.js';
import { caseIndex } from './caseStudies.js';
import { industryList } from './industryProfiles.js';

export const staticRoutes = [
  '/', '/commandcore', '/pricing', '/industries',
  '/industries/marketing', '/industries/fashion-lifestyle', '/industries/industrial',
  '/industries/construction', '/industries/secure', '/industries/digital-twin',
  '/partners', '/get-started', '/people', '/careers', '/contact', '/privacy', '/terms',
];

export const apiRoutes = [
  '/blog', ...blogPosts.map((p) => `/blog/${p.slug}`),
  '/case-studies', ...caseIndex.map((c) => `/case-studies/${c.slug}`),
  ...industryList.map((s) => `/industry/${s.id}`),
];
