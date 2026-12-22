import { useState, useEffect, Fragment } from 'react';
import { useParams, Link } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { imageSize } from '../lib/imageSize';
import ShareRow from '../components/site/ShareRow';
import { blogPosts } from '../data/blogPosts';
import { Img } from '../components/ui/Img';

// UTC: the build (prerender) and every visitor's browser print the same date.
const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* What to read next: the same subject first, then the explainers */
const nextReads = (post) => {
  const rank = (p) => (p.domain === post.domain ? 0 : p.category === 'Guide' ? 1 : 2);
  return blogPosts.filter((p) => p.slug !== post.slug).sort((a, b) => rank(a) - rank(b)).slice(0, 3);
};

/* The page about the thing the article is about */
const SUBJECT = [
  [/commandcore/i, '/commandcore', 'See CommandCore'],
  [/kogo/i, '/industries', 'See KOGO OS and our products'],
  [/./, '/infrastructure', 'See how we deliver AI infrastructure'],
];

const BlogPost = () => {
  const { slug } = useParams();
  const localPost = blogPosts.find(p => p.slug === slug);
  const [dbPost, setDbPost] = useState(null);
  const [dbState, setDbState] = useState('idle'); // idle | loading | found | missing

  // Posts published in Supabase (not in the local sample set) are fetched
  // from the API and mapped into the same shape the detail view renders.
  useEffect(() => {
    if (localPost) return;
    let alive = true;
    setDbPost(null);
    setDbState('loading');
    axios.get(`/api/v1/blog/${encodeURIComponent(slug)}`)
      .then(({ data }) => {
        const p = data?.data;
        if (!alive) return;
        if (!p) { setDbState('missing'); return; }
        setDbPost({
          _id: p.slug, slug: p.slug, title: p.title, excerpt: p.excerpt,
          image: p.coverImage || p.image,
          imagePosition: p.imagePosition || undefined,
          author: { name: p.authorName || 'Arinox AI Team', role: p.authorRole || '' },
          category: p.category, domain: p.domain,
          publishedAt: p.publishedAt, readTime: p.readTime || 5,
          body: Array.isArray(p.body)
            ? p.body
            : (typeof p.body === 'string' && p.body ? p.body.split(/\n\n+/) : null),
        });
        setDbState('found');
      })
      .catch(() => { if (alive) setDbState('missing'); });
    return () => { alive = false; };
  }, [slug, localPost]);

  const post = localPost || dbPost;

  if (!post) {
    if (dbState === 'loading') {
      return (
        <div className="hm-dark"><div className="mx-auto max-w-3xl px-7 pb-24 pt-20 md:pt-24">
          <div className="skeleton h-5 w-40 rounded-md" />
          <div className="skeleton mt-6 h-10 w-full rounded-md md:w-3/4" />
          <div className="skeleton mt-16 aspect-[16/9] w-full rounded-2xl" />
          <div className="skeleton mt-8 h-4 w-full rounded" />
          <div className="skeleton mt-3 h-4 w-11/12 rounded" />
          <div className="skeleton mt-3 h-4 w-9/12 rounded" />
        </div></div>
      );
    }
    return (
      <div className="hm-dark flex min-h-[60vh] flex-col items-center justify-center gap-4 px-7">
        <p className="text-[1rem] text-ink-soft">Post not found.</p>
        <Link to="/blog" className="-my-3 inline-flex items-center gap-2 py-3 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-ember-deep hover:text-ink">
          <ArrowLeft size={14} strokeWidth={2.2} />
          Back to Blog
        </Link>
      </div>
    );
  }

  const subject = SUBJECT.find(([about]) => about.test(`${post.title} ${post.slug}`));

  return (
    <>
      <SEO
        title={`${post.seoTitle || post.title} | Arinox AI`}
        description={post.seoDescription || post.excerpt}
        canonical={`https://www.arinox.ai/blog/${post.slug}`}
        breadcrumbs={[{ name: 'Blog', url: 'https://www.arinox.ai/blog' }]}
        type="article"
        image={typeof post.image === 'string' && post.image.startsWith('http') ? post.image : 'https://www.arinox.ai/og-image.png'}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          ...(typeof post.image === 'string' ? { image: new URL(post.image, 'https://www.arinox.ai').href } : {}),
          author: !post.author?.name || post.author.name === 'Arinox AI Team'
            ? { '@id': 'https://www.arinox.ai/#organization' }
            : { '@type': 'Person', name: post.author.name },
          '@id': `https://www.arinox.ai/blog/${post.slug}#article`,
          publisher: { '@id': 'https://www.arinox.ai/#organization' },
          isPartOf: { '@id': 'https://www.arinox.ai/#website' },
          inLanguage: 'en',
          mainEntityOfPage: { '@type': 'WebPage', '@id': `https://www.arinox.ai/blog/${post.slug}` },
        }}
      />
      <div className="hm-dark hm-read">

      <article className="mx-auto max-w-3xl px-7 pb-24 pt-20 md:pt-24">

        {/* Back */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Link to="/blog" className="mb-6 inline-flex items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.08em] text-ink-soft transition-colors hover:text-ember-deep">
            <ArrowLeft size={14} strokeWidth={2.2} />
            Back to Blog
          </Link>
        </motion.div>

        {/* Meta */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-ember/30 bg-ember/10 px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ember-deep">{post.category}</span>
          {post.domain && <span className="font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">{post.domain}</span>}
          <span className="ml-auto font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">
            {formatDate(post.publishedAt)} · {post.readTime} min read
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 mt-5 font-display text-[2.125rem] leading-[1.08] tracking-[-0.025em] text-ink md:text-[2.875rem]"
        >
          {post.title}
        </motion.h1>

        {/* Hero image */}
        <div className="img-frame mb-8 aspect-[16/9] overflow-hidden rounded-2xl border border-line">
          <Img
            src={post.image}
            alt={post.title}
            {...imageSize(post.image)}
            className="h-full w-full object-cover"
            style={post.imagePosition ? { objectPosition: post.imagePosition } : undefined}
          />
        </div>

        {/* Author */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mb-10 flex items-center gap-3 border-b border-line pb-8">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-paper-2 font-mono text-[0.8125rem] text-ember-deep">
            {post.author.name.charAt(0)}
          </div>
          <div>
            <p className="font-display text-[1.0625rem] tracking-[-0.01em] text-ink">{post.author.name}</p>
            <p className="mt-0.5 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink-faint">{post.author.role}</p>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-5">
          <p className="text-[1.09375rem] leading-[1.75] text-ink">{post.excerpt}</p>
          {post.body?.map((para, i) => (
            i === post.body.length - 1 ? (
              <div key={i} className="mt-10 border-t border-line pt-6">
                <p className="eyebrow mb-2 text-ink-faint">Research Note</p>
                <p className="text-[0.90625rem] leading-relaxed text-ink-soft">{para.replace(/^Do your own research:\s*/i, '')}</p>
              </div>
            ) : (
              <Fragment key={i}>
                <p className="text-[1.03125rem] leading-[1.75] text-ink-soft">{para}</p>
                {post.inlineImage && post.inlineImage.after === i && (
                  <figure className="my-8">
                    <img
                      src={post.inlineImage.src}
                      alt={post.inlineImage.alt}
                      {...imageSize(post.inlineImage.src)}
                      loading="lazy"
                      className="w-full border border-line"
                    />
                    {post.inlineImage.caption && (
                      <figcaption className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-ink-faint">
                        {post.inlineImage.caption}
                      </figcaption>
                    )}
                  </figure>
                )}
              </Fragment>
            )
          ))}
        </motion.div>

        {/* Share */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-12">
          <ShareRow label="Share this piece" title={post.title} url={`https://www.arinox.ai/blog/${post.slug}`} />
        </motion.div>

        <nav className="guides" aria-label="Read next">
          <h2>Read next</h2>
          <ul>
            {nextReads(post).map((p) => (
              <li key={p.slug}><Link className="hm-link" to={`/blog/${p.slug}`}>{p.title}</Link></li>
            ))}
            <li><Link className="hm-link" to={subject[1]}>{subject[2]}</Link></li>
          </ul>
        </nav>
      </article>
      </div>
    </>
  );
};

export default BlogPost;
