import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/ui/SEO';
import { Section } from '../components/site/Section';
import { Label } from '../components/site/Layout';
import { Button } from '../components/site/Button';
import { PageField } from '../components/site/PageField';
import { CtaBand } from '../components/site/Shell';
import { company } from '../data/site';
import { Img } from '../components/ui/Img';

/* Partner logos - one flat set, no categories.
   Each item carries explicit w/h (equal ~4,200px² footprint, max 150×44)
   because the source logos have wildly different aspect ratios - a fixed
   height makes wide wordmarks dwarf square marks. Sizes are pre-computed
   from each file's ratio; object-contain guards against drift. */
const partners = [
  { name: 'E2E Cloud', logo: '/images/logos/dark/e2e-networks.webp', w: 65, h: 44 },
  { name: 'Altos', logo: '/images/logos/dark/altos.webp', w: 126, h: 33 },
  { name: 'HPE', logo: '/images/logos/dark/hpe.webp', w: 100, h: 42 },
  { name: 'IBM', logo: '/images/logos/dark/ibm.webp', w: 106, h: 40 },
  { name: 'Hitachi Systems', logo: '/images/logos/dark/hitachi.webp', w: 150, h: 23 },
  { name: 'NVIDIA', logo: '/images/logos/dark/nvidia_logo.webp', w: 150, h: 27 },
  { name: 'Qualcomm', logo: '/images/logos/dark/qualcomm.webp', w: 150, h: 28 },
  { name: 'TechData', logo: '/images/logos/dark/techdata.webp', w: 124, h: 34 },
  { name: 'Redington', logo: '/images/logos/dark/redington.webp', w: 127, h: 33 },
  { name: 'Informage', logo: '/images/logos/dark/informage.webp', w: 133, h: 31 },
  { name: 'Dataquark', logo: '/images/logos/dark/dataquark.webp', w: 66, h: 44 },
  { name: 'LS Digital', logo: '/images/logos/dark/lsdigital.webp', w: 52, h: 44 },
  { name: 'Coforge', logo: '/images/logos/dark/coforge.webp', w: 138, h: 30 },
  { name: 'Celkon', logo: '/images/logos/dark/celkon.webp', w: 147, h: 28 },
  { name: 'Nikom', logo: '/images/logos/dark/nikom.webp', w: 124, h: 34 },
  { name: 'Langoor', logo: '/images/logos/dark/langoor.webp', w: 150, h: 15 },
  { name: 'BloxBitz', logo: '/images/logos/dark/bloxbitz.webp', w: 116, h: 36 },
  { name: 'Ai-ERA', logo: '/images/logos/dark/ai-era.webp', w: 114, h: 37 },
  { name: 'CSM Technologies', logo: '/images/logos/dark/csm.webp', w: 147, h: 28 },
  /* Official logo, colours unchanged (from thephygitalstudio.com). The file carries
     ~16% transparent padding, hence the inflated w/h to match the ~4,200px²
     footprint of the others. */
  { name: 'The Phygital Studio', logo: '/images/logos/dark/phygital-studio.webp', w: 120, h: 55 },
];

const tracks = [
  {
    num: '01',
    label: 'For System Integrators',
    title: 'Deploy with confidence.',
    desc: 'Access pre-validated AI agents ready for enterprise deployment. Co-deliver with Arinox to expand your AI practice, faster go-to-market, larger wins, without building from the ground up.',
    tags: ['Co-delivery', 'Pre-built agents', 'Faster GTM'],
  },
  {
    num: '02',
    label: 'For Technology Partners',
    title: 'Build where it lands.',
    desc: 'Bring your AI models, hardware, or platform into real enterprise deployments. We co-create on sovereign infrastructure and open SI channels.',
    tags: ['Co-creation', 'Hardware & infra', 'GTM access'],
  },
  {
    num: '03',
    label: 'For Resellers & GTM',
    title: 'Revenue that compounds.',
    desc: 'Extend sovereign AI to markets where trusted local relationships matter. Resell under your brand with deal registration, margin protection, and enablement.',
    tags: ['Deal registration', 'Margin protection', 'Sales enablement'],
  },
  {
    num: '04',
    label: 'For Data Centre & Infrastructure Partners',
    title: 'Capacity with a solution on it.',
    desc: 'Bring hosting and GPU capacity. We bundle it with KOGO OS, so clients get a complete system running on your infrastructure.',
    tags: ['Hosting', 'GPU capacity', 'Joint solutions'],
    link: { to: '/infrastructure', label: 'AI infrastructure' },
  },
];

const Partners = () => (
  <>
    <SEO
      title="Partners | Arinox AI"
      description="Arinox assembles a focused stack, infrastructure, hardware, silicon and data, into one governed system that runs inside your perimeter."
      canonical="https://www.arinox.ai/partners"
    />
    <div className="hm-dark">

    <section className="relative overflow-hidden border-b border-line px-7 pb-12 pt-20 md:pt-28">
      <PageField shape="links" />
      <div className="relative mx-auto grid max-w-[68.5rem] items-center gap-10 lg:grid-cols-[1.02fr_0.98fr]">
        <div>
        <Label>Partners</Label>
        <h1 className="mt-5 max-w-3xl font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] md:text-[3.875rem]">
          The partners behind <span className="italic text-ember">every deployment.</span>
        </h1>
        <p className="mt-6 max-w-[600px] text-lg leading-relaxed text-ink-soft">
          We don&apos;t collect vendors. Every deployment is built from a small, deliberate set of
          parts, and orchestrated by us, so what you run is one governed system.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button to="/get-started?intent=partnership" variant="dark">
            Partner with us <ArrowUpRight size={14} strokeWidth={2.2} />
          </Button>
          <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="-my-3 inline-flex items-center gap-2 py-3 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-ink">
            LinkedIn <ArrowUpRight size={14} strokeWidth={2.2} />
          </a>
        </div>
        </div>
        <div className="pf-space" aria-hidden />
      </div>
    </section>

    <Section border={false}>
      {/* The partner wall: centred rows so a short last row reads as intentional.
          Logos keep their own colours; files in logos/dark have dark lettering turned light. */}
      <h2 className="max-w-2xl font-display text-[2.125rem] leading-[1.08] tracking-[-0.02em] md:text-[2.875rem]">The stack</h2>
      <p className="mt-4 text-[1.0625rem] text-ink-soft">{partners.length} partners across infrastructure, silicon and channel.</p>
      <ul className="hm-wall">
        {partners.map((p) => (
          <li key={p.name}>
            <Img src={p.logo} alt={p.name} loading="lazy" width={p.w} height={p.h} style={{ width: p.w, height: p.h }} />
          </li>
        ))}
      </ul>
    </Section>

    <Section border>
      <Label>Working with us</Label>
      <h2 className="mt-5 max-w-2xl font-display text-[2.125rem] leading-[1.08] tracking-[-0.02em] md:text-[2.875rem]">
        Four ways to partner.
      </h2>
      <div className="mt-12 border-t border-ink/80">
        {tracks.map(({ num, label, title, desc, tags, link }) => (
          <div key={label} className="grid gap-6 border-b border-line py-8 md:grid-cols-12">
            <div className="md:col-span-1">
              <span className="num font-display text-2xl text-ink-faint">{num}</span>
            </div>
            <div className="md:col-span-3">
              <p className="eyebrow text-ember-deep">{label}</p>
              <h3 className="mt-2 font-display text-[1.5rem] leading-tight tracking-[-0.01em]">{title}</h3>
            </div>
            <div className="md:col-span-5">
              <p className="text-[1rem] leading-relaxed text-ink-soft">{desc}</p>
              {link && (
                <Link to={link.to} className="mt-3 inline-block text-[0.90625rem] text-ember-deep underline underline-offset-4">{link.label}</Link>
              )}
            </div>
            <p className="font-mono text-[0.71875rem] uppercase leading-relaxed tracking-[0.1em] text-ink-faint md:col-span-3 md:text-right">
              {tags.join(', ')}
            </p>
          </div>
        ))}
      </div>
    </Section>
    </div>

    <CtaBand
      field="bridge"
      title="Partner with Arinox."
      primary={{ label: 'Partner with us', to: '/get-started?intent=partnership' }}
      offer={
        <>
          Bring your practice, platform, or channel.{' '}
          <b className="font-medium text-white">It starts with a conversation.</b>
        </>
      }
    />
  </>
);

export default Partners;
