import { Helmet } from 'react-helmet-async';
import { company, home } from '../../data/site';
import { lastModifiedFor } from '../../data/pageDates';

const SITE = 'https://www.arinox.ai';
const ORG_ID = `${SITE}/#organization`;
const ORG_DESCRIPTION = `${home.definition} KOGO OS is its flagship agentic operating system, and CommandCore is its appliance for air-gapped sites. Arinox is a brand of Adisen Tech Private Limited.`;

/* The one Organization node every page carries; page schema links to it by @id. */
const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Arinox AI',
  alternateName: 'Arinox',
  legalName: 'Adisen Tech Private Limited',
  url: SITE,
  logo: { '@type': 'ImageObject', '@id': `${SITE}/#logo`, url: `${SITE}/logo.png` },
  description: ORG_DESCRIPTION,
  email: 'assist@arinox.ai',
  foundingDate: '2022',
  founder: [
    { '@type': 'Person', name: 'Ajay Kharbanda', jobTitle: 'CEO & Founder' },
    { '@type': 'Person', name: 'Dr Chytra V Anand', jobTitle: 'Director & Co-Founder' },
  ],
  knowsAbout: ['AI infrastructure', 'Agentic AI', 'Sovereign AI', 'Private AI', 'Air-gapped AI', 'On-premises AI', 'KOGO OS', 'CommandCore'],
  sameAs: [
    company.linkedin,
    'https://www.youtube.com/@arinoxai',
  ],
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'IN',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: 'assist@arinox.ai',
    availableLanguage: 'English',
  },
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: 'Arinox AI',
  url: `${SITE}/`,
  publisher: { '@id': ORG_ID },
  inLanguage: 'en',
};

/* Meta descriptions stay within 155 characters: whole words, then an ellipsis. */
export const clipDescription = (text = '', max = 155) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.]+$/, '')}…`;
};

/* Short page name for breadcrumbs: the part of the title before " | ". */
const pageName = (title) => title.split(' | ')[0].replace(/[®™]/g, '').trim();

const breadcrumbList = (canonical, name, trail) => {
  const items = [{ name: 'Home', url: `${SITE}/` }, ...(trail || []), { name, url: canonical }];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
};

/* Pages ship their own schema with an @context; inside @graph it is shared. */
const asNodes = (jsonLd) => (Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])
  .map(({ '@context': _ctx, ...node }) => node);

/**
 * Per-page <head>: title, description, canonical, social tags and one JSON-LD
 * @graph (Organization everywhere, WebSite on Home, BreadcrumbList on every
 * other indexable page, plus whatever the page passes in `jsonLd`).
 *  - breadcrumbs: optional middle crumbs, e.g. [{ name: 'Products', url }]
 *  - noindex: the 404 and legal pages (no canonical, robots noindex)
 */
const SEO = ({
  title = 'Arinox AI',
  socialTitle,
  description = home.definition,
  canonical = `${SITE}/`,
  image = `${SITE}/og-image.png`,
  type = 'website',
  keywords = 'AI transformation, private AI, enterprise AI, on-premises AI, CommandCore, KOGO, agentic AI, AI consulting, sovereign AI, India AI company',
  jsonLd,
  breadcrumbs,
  noindex = false,
}) => {
  const fullTitle = title.includes('Arinox') ? title : `${title} | Arinox AI`;
  const metaDescription = clipDescription(description);
  const isHome = canonical.replace(/\/+$/, '') === SITE;

  const graph = [organization];
  if (!noindex) {
    graph.push(isHome ? website : breadcrumbList(canonical, pageName(fullTitle), breadcrumbs));
  }
  const modified = noindex ? null : lastModifiedFor(canonical);
  if (modified) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: fullTitle,
      dateModified: modified,
      isPartOf: { '@id': `${SITE}/#website` },
      publisher: { '@id': ORG_ID },
      inLanguage: 'en',
    });
  }
  graph.push(...asNodes(jsonLd));

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'} />
      <meta name="author" content="Arinox AI" />
      {!noindex && <link rel="canonical" href={canonical} />}

      {/* Open Graph */}
      <meta property="og:title" content={socialTitle || fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={type} />
      {!noindex && <meta property="og:url" content={canonical} />}
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={fullTitle} />
      <meta property="og:site_name" content="Arinox AI" />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@ArinoxAI" />
      <meta name="twitter:title" content={socialTitle || fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={image} />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}
      </script>
    </Helmet>
  );
};

/* VideoObject for a suite film ({ youtubeId, videoTitle, uploadDate, duration }). */
export const videoJsonLd = (film, description) => ({
  '@type': 'VideoObject',
  name: film.videoTitle,
  description,
  thumbnailUrl: `https://i.ytimg.com/vi/${film.youtubeId}/maxresdefault.jpg`,
  uploadDate: film.uploadDate,
  ...(film.isoDuration ? { duration: film.isoDuration } : {}),
  contentUrl: `https://www.youtube.com/watch?v=${film.youtubeId}`,
  embedUrl: `https://www.youtube.com/embed/${film.youtubeId}`,
  publisher: { '@id': ORG_ID },
});

/* FAQPage node for the questions shown on a page ([{ q, a }]). */
export const faqJsonLd = (items, url) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

/* Service node for a product/OS page, provided by the Organization. */
export const serviceJsonLd = ({ name, description, url, serviceType }) => ({
  '@type': 'Service',
  name,
  description,
  url,
  serviceType,
  provider: { '@id': ORG_ID },
});

export default SEO;
