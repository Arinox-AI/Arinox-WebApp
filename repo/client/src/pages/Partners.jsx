import { ArrowUpRight } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { Section } from '../components/site/Section';
import { Label } from '../components/site/Layout';
import { Button } from '../components/site/Button';
import { HalftoneBackground } from '../components/site/HalftoneBackground';
import { CtaBand } from '../components/site/Shell';
import { company } from '../data/site';
import Illustration from '../components/site/Illustration';

/* Partner logos - one flat set, no categories.
   Each item carries explicit w/h (equal ~4,200px² footprint, max 150×44)
   because the source logos have wildly different aspect ratios - a fixed
   height makes wide wordmarks dwarf square marks. Sizes are pre-computed
   from each file's ratio; object-contain guards against drift. */
const partners = [
  { name: 'E2E Cloud', logo: '/images/logos/e2e-networks.png', w: 65, h: 44 },
  { name: 'Altos', logo: '/images/logos/altos.svg', w: 126, h: 33 },
  { name: 'HPE', logo: '/images/logos/hpe.svg', w: 100, h: 42 },
  { name: 'IBM', logo: '/images/logos/ibm.svg', w: 106, h: 40 },
  { name: 'Hitachi Systems', logo: '/images/logos/hitachi.svg', w: 150, h: 23 },
  { name: 'NVIDIA', logo: '/images/logos/NVIDIA_logo.svg', w: 150, h: 27 },
  { name: 'Qualcomm', logo: '/images/logos/qualcomm.svg', w: 150, h: 28 },
  { name: 'TechData', logo: '/images/logos/techdata.svg', w: 124, h: 34 },
  { name: 'Redington', logo: '/images/logos/redington.svg', w: 127, h: 33 },
  { name: 'Informage', logo: '/images/logos/informage.png', w: 133, h: 31 },
  { name: 'Dataquark', logo: '/images/logos/dataquark.png', w: 66, h: 44 },
  { name: 'LS Digital', logo: '/images/logos/lsdigital-sm.webp', w: 52, h: 44 },
  { name: 'Coforge', logo: '/images/logos/Coforge.webp', w: 138, h: 30 },
  { name: 'Celkon', logo: '/images/logos/celkon-sm.webp', w: 147, h: 28 },
  { name: 'Nikom', logo: '/images/logos/nikom-sm.webp', w: 124, h: 34 },
  { name: 'Langoor', logo: '/images/logos/langoor.png', w: 150, h: 15 },
  { name: 'BloxBitz', logo: '/images/logos/bloxbitz.png', w: 116, h: 36 },
  { name: 'Ai-ERA', logo: '/images/logos/ai-era.png', w: 114, h: 37 },
  /* Official, unmodified logo (from thephygitalstudio.com). The file carries
     ~16% transparent padding, hence the inflated w/h to match the ~4,200px²
     footprint of the others. */
  { name: 'The Phygital Studio', logo: '/images/logos/phygital-studio.png', w: 120, h: 55 },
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
];

const Partners = () => (
  <>
    <SEO
      title="Partners | Sovereign AI, Delivered Together | Arinox AI"
      description="Arinox assembles a focused stack, infrastructure, hardware, silicon and data, into one governed system that runs inside your perimeter."
      canonical="https://www.arinox.ai/partners"
    />

    <section className="relative overflow-hidden border-b border-line px-7 pb-12 pt-20 md:pt-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-70" aria-hidden>
        <HalftoneBackground dotSize={4} spacing={20} dotColor="#ff6301" opacity={0.35} gradient={{ type: 'linear', angle: 90 }} />
      </div>
      <div className="relative mx-auto grid max-w-[68.5rem] items-center gap-10 lg:grid-cols-[1.02fr_0.98fr]">
        <div>
        <Label>Partners</Label>
        <h1 className="mt-5 max-w-3xl font-display text-[40px] leading-[1.06] tracking-[-0.025em] md:text-[62px]">
          One stack, assembled around <span className="italic text-ember">your constraint.</span>
        </h1>
        <p className="mt-6 max-w-[600px] text-lg leading-relaxed text-ink-soft">
          We don&apos;t collect vendors. Every deployment is built from a small, deliberate set of
          parts, and orchestrated by us, so what you run is one governed system.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button to="/get-started?intent=partnership" variant="dark">
            Partner with us <ArrowUpRight size={14} strokeWidth={2.2} />
          </Button>
          <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="-my-3 inline-flex items-center gap-2 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-ink">
            LinkedIn <ArrowUpRight size={14} strokeWidth={2.2} />
          </a>
        </div>
        </div>
        <Illustration
          variant="hero"
          eager
          src="/images/industries/partners-hero.svg"
          alt="A person fitting orange building blocks into place on a large board"
        />
      </div>
    </section>

    <Section border={false}>
      {/* The partner wall: borderless, centred rows so a short last row reads
          as intentional (19 logos never form a full grid). Logos sit in one ink
          tone (user-approved 2026-11-27); hover/focus restores brand colour and
          shows a mono name tag. */}
      <div className="flex flex-col gap-2 border-b border-ink/80 pb-4 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label>The stack</Label>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">
          {partners.length} partners · infrastructure · silicon · channel
        </span>
      </div>
      <ul className="mx-auto mt-8 flex max-w-6xl flex-wrap justify-center">
        {partners.map((p) => (
          <li
            key={p.name}
            tabIndex={0}
            className="group relative flex h-28 basis-1/2 items-center justify-center px-4 outline-none focus-visible:ring-2 focus-visible:ring-ember md:h-32 md:basis-1/4 lg:basis-1/5"
          >
            <img
              src={p.logo}
              alt={p.name}
              loading="lazy"
              width={p.w}
              height={p.h}
              style={{ width: p.w, height: p.h }}
              className="max-w-full shrink-0 object-contain opacity-75 mix-blend-multiply contrast-125 grayscale transition duration-300 group-hover:scale-105 group-hover:opacity-100 group-hover:filter-none group-focus-visible:opacity-100 group-focus-visible:filter-none motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <span
              aria-hidden
              className="absolute bottom-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {p.name}
            </span>
          </li>
        ))}
      </ul>
    </Section>

    <Section border>
      <Label>Working with us</Label>
      <h2 className="mt-5 max-w-2xl font-display text-[34px] leading-[1.08] tracking-[-0.02em] md:text-[46px]">
        Three ways to partner.
      </h2>
      <div className="mt-12 border-t border-ink/80">
        {tracks.map(({ num, label, title, desc, tags }) => (
          <div key={label} className="grid gap-6 border-b border-line py-8 md:grid-cols-12">
            <div className="md:col-span-1">
              <span className="num font-mono text-2xl text-ink-faint">{num}</span>
            </div>
            <div className="md:col-span-3">
              <p className="eyebrow text-ember-deep">{label}</p>
              <h3 className="mt-2 font-display text-lg tracking-[-0.01em]">{title}</h3>
            </div>
            <div className="md:col-span-5">
              <p className="text-[14.5px] leading-relaxed text-ink-soft">{desc}</p>
            </div>
            <p className="font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.1em] text-ink-faint md:col-span-3 md:text-right">
              {tags.join(' · ')}
            </p>
          </div>
        ))}
      </div>
    </Section>

    <CtaBand
      title="Partner with Arinox."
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
