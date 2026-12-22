/* When each page's content last changed, shown in the footer ("Page last
   updated") and emitted as WebPage.dateModified in the JSON-LD.

   Real dates only: bump a page's date when you change its copy or layout,
   never to look fresh. This table mirrors server/src/data/sitemap.js (the
   sitemap's <lastmod>); client/tests/pageDates.test.js fails if they drift. */
export const PAGE_LASTMOD = {
  '/': '2026-12-22',
  '/commandcore': '2026-12-22',
  '/case-studies': '2026-12-14',
  '/industries': '2026-12-22',
  '/industries/marketing': '2026-12-03',
  '/industries/fashion-lifestyle': '2026-11-27',
  '/industries/industrial': '2026-11-27',
  '/industries/construction': '2026-12-11',
  '/industries/secure': '2026-11-27',
  '/industries/digital-twin': '2026-11-27',
  '/industry/bfsi': '2026-12-22',
  '/industry/healthcare': '2026-12-22',
  '/industry/manufacturing': '2026-12-22',
  '/industry/defence': '2026-12-22',
  '/industry/government': '2026-12-22',
  '/industry/fmcg': '2026-12-22',
  '/industry/retail': '2026-12-22',
  '/infrastructure': '2026-12-22',
  '/partners': '2026-12-22',
  '/people': '2026-12-22',
  '/get-started': '2026-11-26',
  '/contact': '2026-12-14',
  '/pricing': '2026-11-27',
  '/blog': '2026-11-27',
  '/careers': '2026-12-22',
  '/privacy': '2026-12-22',
  '/terms': '2026-11-27',
  '/cookies': '2026-12-22',
};

export const CASE_STUDIES_LASTMOD = '2026-11-27';

const normalise = (p) => {
  const path = (p || '/').split(/[?#]/)[0].replace(/\/+$/, '');
  return path === '' ? '/' : path;
};

/* ISO date for a path, or null (blog posts carry their own dates; unknown
   routes and the 404 get none). Accepts a full URL or a path. */
export const lastModifiedFor = (urlOrPath) => {
  const path = normalise(String(urlOrPath).replace(/^https?:\/\/[^/]+/, ''));
  if (PAGE_LASTMOD[path]) return PAGE_LASTMOD[path];
  if (path.startsWith('/case-studies/')) return CASE_STUDIES_LASTMOD;
  return null;
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

/* "2026-12-04" -> "4 December 2026" (no Date object: no timezone drift). */
export const formatDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
