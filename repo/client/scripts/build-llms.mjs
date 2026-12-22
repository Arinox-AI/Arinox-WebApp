/* Builds public/llms.txt — the plain-text site summary that AI search and
   answer engines (GEO) read. Generated from the same data files the pages
   render, so it can never say something the site does not:
     data/site.js            company facts
     data/industries.js      products
     data/caseStudies.js     every case, the anchor deployment
     data/industryProfiles.js industry summaries
   Runs before every build (npm "prebuild"). Do not edit public/llms.txt by hand. */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { company, home } from '../src/data/site.js';
import { products, flagship } from '../src/data/industries.js';
import { infrastructureFaq, productsFaq } from '../src/data/faqs.js';
import { commandCoreFaq } from '../src/data/commandcore.js';
import { blogPosts } from '../src/data/blogPosts.js';
import { sectors, anchorDeployment, caseSlug } from '../src/data/caseStudies.js';
import { industryList } from '../src/data/industryProfiles.js';

const BASE = 'https://www.arinox.ai';
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'llms.txt');
const clean = (s) => String(s).replace(/\s+/g, ' ').replace(/™/g, '').trim();
const profile = Object.fromEntries(industryList.map((s) => [s.id, s]));

const L = [];
L.push(`# ${company.name}`, '');
L.push(`> ${home.definition}`, '');
L.push(`${company.name} is operated by ${company.entity} (${company.entityNote}). ${company.recognition}. Contact: ${company.email}.`, '');

L.push('## Products', '');
L.push(`- [${flagship.name}](${BASE}/blog/what-is-kogo-os): ${clean(flagship.tagline)} ${clean(flagship.short)} ${flagship.info.map((r) => `${r.t}: ${r.d}`).join('; ')}.`);
for (const p of products) L.push(`- [${clean(p.name)}](${BASE}${p.to}): ${clean(p.line)}`);
L.push('');

L.push('## Industries', '');
L.push(`Index of all industries and case studies: ${BASE}/case-studies`, '');
for (const s of sectors) {
  const pr = profile[s.id];
  const page = pr ? `${BASE}/industry/${s.id}` : `${BASE}/case-studies`;
  L.push(`### [${s.label}](${page})`, '');
  L.push(`Regulatory context: ${s.regHook}.`);
  if (pr) L.push('', clean(pr.summary));
  if (pr?.record) L.push('', clean(pr.record.line));
  L.push('');
  for (const c of s.useCases) {
    L.push(`- [${clean(c.title)}](${BASE}/case-studies/${caseSlug(c.title)}): ${clean(c.outcome)}`);
  }
  L.push('');
}

L.push(`## ${anchorDeployment.label}: ${anchorDeployment.client}`, '');
L.push(clean(anchorDeployment.headline), '');
for (const p of anchorDeployment.body) L.push(clean(p), '');

L.push('## Figures', '');
L.push('Each figure on the site carries its basis: client outcome (published on this site), earlier figure (published on an earlier version of the site), platform capability (not a client outcome), industry benchmark (not a client result), or on request (not cleared to publish). Read figures on the case pages with that basis.', '');

L.push('## Questions and answers', '');
for (const [path, faq] of [['/', home.faq], ['/industries', productsFaq], ['/infrastructure', infrastructureFaq], ['/commandcore', commandCoreFaq]]) {
  for (const f of faq.items) L.push(`### ${clean(f.q)}`, '', `${clean(f.a)} (${BASE}${path})`, '');
}

L.push('## Guides', '');
for (const p of blogPosts.filter((b) => b.category === 'Guide')) L.push(`- [${clean(p.title)}](${BASE}/blog/${p.slug}): ${clean(p.excerpt)}`);
L.push('');

L.push('## Pages', '');
for (const [name, path, note] of [
  ['CommandCore', '/commandcore', 'the sovereign AI appliance'],
  ['All products', '/industries', 'the product line'],
  ['AI infrastructure', '/infrastructure', 'hosting, GPUs and KOGO OS, bundled and set up by one team'],
  ['Pricing', '/pricing', 'how engagements are priced'],
  ['Get your AI roadmap', '/get-started', 'client intake'],
  ['People', '/people', 'leadership and advisors'],
  ['Partners', '/partners', 'who we build with'],
  ['Careers', '/careers', 'open roles'],
  ['Blog', '/blog', 'articles and research'],
  ['Contact', '/contact', 'book a call'],
]) L.push(`- [${name}](${BASE}${path}): ${note}`);
L.push('');

writeFileSync(out, L.join('\n'));
console.log(`llms.txt written (${L.length} lines)`);
