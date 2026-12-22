/* ─── The product line (hub) ────────────────────────────────
   The industry suites, productized: separate packaged AI products,
   each built for a sector, deployed mostly in the cloud. One entry
   per product: what it is, the benefit, the three info rows the hub
   card carries, and its illustration.

   `status` renders as a pill on the hub card when set. The slot sits
   empty for all four products — the user had "In development" on Secure
   OS for a day (2026-10-29) and removed it on review; pills stay unused
   until they ask for them.
   ──────────────────────────────────────────────────────────── */

export const industriesMeta = {
  overline: 'All products',
  title: 'One platform. A system for every part of your business.',
  lead: 'KOGO OS, our flagship agentic operating system, runs the AI agents. Each product puts them to work in one area. Your data stays inside, and every decision stays yours.',
  spine: 'Signals in, decisions out, you approve. The same loop runs under every product.',
};

/* The flagship opens the hub, above the product list. It is told in full on the
   CommandCore page, so it links there and is not in the Products menu. */
export const flagship = {
  id: 'kogo-os',
  name: 'KOGO OS',
  tagline: 'Our flagship agentic operating system.',
  short: 'The layer between your infrastructure and your work. It builds AI agents, runs them together, manages their memory and tools, and logs every action.',
  info: [
    { t: 'Models', d: '250+ supported' },
    { t: 'Integrations', d: '500+ with the tools you use' },
    { t: 'Agents', d: '100+ ready to start with' },
  ],
  to: '/commandcore#kogo',
  cta: 'Explore KOGO OS',
};

export const products = [
  /* The appliance comes first: "Solutions" in the nav lands here, so the
     flagship must be on this page, not only in the dropdown. */
  {
    id: 'commandcore',
    name: 'CommandCore™',
    status: '',
    available: true,
    tagline: 'Agentic AI in a box.',
    short: 'Our own AI appliance: compute, models, agents and governance in one machine, inside your building.',
    line: 'Our sovereign AI appliance: a self-contained micro-datacenter that brings compute, models, agentic intelligence and governance inside your perimeter.',
    info: [
      { t: 'Runs', d: 'in your building, air-gapped' },
      { t: 'Inside', d: 'compute, models, KOGO OS' },
      { t: 'Out', d: 'zero data egress' },
    ],
    visual: '/images/commandcore/commandcore-xl2.webp',
    visualAlt: 'The CommandCore XL appliance',
    to: '/commandcore',
    cta: 'Open CommandCore',
  },
  {
    id: 'marketing-os',
    name: 'Marketing OS',
    status: '',
    available: true,
    tagline: 'Every signal read as it lands. Every fix drafted with its reason.',
    short: 'Ads, funnel, footfall and CRM in one operating picture. You approve every move.',
    line: 'An AI-native control plane for marketing: ads, funnel, footfall and CRM in one operating picture. You approve every move.',
    info: [
      { t: 'Signals in', d: 'ads, funnel, store and CRM' },
      { t: 'Agents', d: 'monitor, analyse, decide' },
      { t: 'Decisions out', d: 'pause, scale, create, send' },
    ],
    visual: '/images/industries/marketing-signals.svg',
    visualAlt: 'Two people at a large analytics chart on a screen — one presenting, one reviewing the growth curve',
    to: '/industries/marketing',
    cta: 'Open Marketing OS',
  },
  {
    id: 'fashion-lifestyle',
    name: 'Fashion & Lifestyle OS',
    status: '',
    available: true,
    tagline: 'From product concept to delivery, in one picture.',
    short: 'Product development, sourcing, production, inventory and sales in one place, for apparel, footwear, accessories, home goods and workwear.',
    line: 'One control plane across product development, sourcing, production, inventory and sales, for apparel, footwear, accessories, home goods, lifestyle products and workwear.',
    info: [
      { t: 'Signals in', d: 'orders, production, materials, quality' },
      { t: 'Agents', d: 'monitor, analyse, decide' },
      { t: 'Decisions out', d: 're-plan, re-route, expedite, correct' },
    ],
    visual: '/images/industries/fashion-lifestyle-control.svg',
    visualAlt: 'A person trying on clothes in front of a mirror — an unDraw illustration recoloured to the site palette',
    to: '/industries/fashion-lifestyle',
    cta: 'Open Fashion & Lifestyle OS',
    sectors: 'Apparel · Footwear · Accessories · Home goods · Lifestyle products · Workwear',
  },
  {
    id: 'industrial-os',
    name: 'Manufacturing OS',
    status: '',
    available: true,
    tagline: 'From order to production to delivery, in one picture.',
    short: 'For factories, manufacturers and exporters: planning, materials, capacity, shop floor, quality and delivery read together, so problems surface before they cost the shift.',
    line: 'One control plane for factories, manufacturers, exporters and production-led businesses: production planning, materials, capacity, shop-floor visibility, quality and delivery commitments read together, so problems surface before they cost the shift.',
    info: [
      { t: 'Signals in', d: 'orders, materials, machines, quality' },
      { t: 'Agents', d: 'monitor, analyse, decide' },
      { t: 'Decisions out', d: 're-plan, re-route, expedite, correct' },
    ],
    visual: '/images/industries/industrial-line.svg',
    visualAlt: 'A factory building with smokestacks and a delivery truck outside',
    to: '/industries/industrial',
    cta: 'Open Manufacturing OS',
    sectors: 'Metals & Steel · Textiles & Apparel · Automotive · Electronics · Food & Pharma · Furniture & Furnishings',
  },
  {
    id: 'construction-os',
    name: 'Construction OS',
    status: '',
    available: true,
    tagline: 'One chain from land to the bank entry.',
    short: 'Land, contracts, approvals, sales, site work and money, linked in one chain. Agents run the routine, people handle the exceptions.',
    line: 'Every project is six businesses in one — land, contracts, approvals, sales, site work and money. One AI-native chain links them, where every link carries proof, AI agents run the routine and people handle the exceptions.',
    info: [
      { t: 'Signals in', d: 'contracts, site evidence, sales, bank entries' },
      { t: 'Agents', d: 'twenty-five, each owning one outcome' },
      { t: 'Decisions out', d: 'release, block, chase, escalate' },
    ],
    visual: '/images/industries/construction-site.svg',
    visualAlt: 'A tower under construction with a crane beside it',
    to: '/industries/construction',
    cta: 'Open Construction OS',
    sectors: 'Developers · Contractors · Project owners · Residential · Commercial · Hospitality',
  },
  {
    id: 'secure-os',
    name: 'Secure OS',
    status: '',
    available: true,
    tagline: 'The perimeter watches back.',
    short: 'Agents that attack and defend on your side of the wall, a perimeter that learns every attempt, and files that refuse to move quietly.',
    line: 'One control plane for security operations: agents that attack and defend on your side of the wall, a perimeter that learns every attempt, files that refuse to move quietly.',
    info: [
      { t: 'Signals in', d: 'the whole estate, live' },
      { t: 'Agents', d: 'attack, defend, remember' },
      { t: 'Decisions out', d: 'contain, flag, report' },
    ],
    visual: '/images/industries/secure-os.svg',
    visualAlt: 'A person standing guard beside a large shield in front of a server rack',
    to: '/industries/secure',
    cta: 'Open Secure OS',
  },
  {
    id: 'digital-twin',
    name: 'Digital Twin++',
    status: '',
    available: true,
    tagline: 'A twin that sees, predicts and acts.',
    short: 'Operations, security, assets, simulation, cyber and crisis response in one live picture of government and defence sites. Air-gapped, with a human approving every action.',
    line: 'The sovereign, AI-native digital twin for government and defence sites: operations, security, assets, simulation, cyber and crisis response in one live picture. Air-gapped, with a human approving every action.',
    info: [
      { t: 'Signals in', d: 'cameras, sensors, systems, drawings' },
      { t: 'Agents', d: 'see, understand, predict' },
      { t: 'Decisions out', d: 'work orders, alerts, re-plans' },
    ],
    visual: '/images/industries/digital-twin.svg',
    visualAlt: 'A site with a runway and buildings, and above it a floating twin layer of the same buildings in outline, linked by dotted lines',
    to: '/industries/digital-twin',
    cta: 'Open Digital Twin++',
    sectors: 'Airports · Defence bases · Ports · Rail · Power · Secure campuses',
  },
];

/* The shared spine under every product — carried as one line on the hub;
   each suite page explains its own loop in full. */
