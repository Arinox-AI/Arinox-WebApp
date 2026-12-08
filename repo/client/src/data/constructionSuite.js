/* ─── Industry suite · Construction OS (brief page) ────────
   One AI operating fabric from land to handover, for developers,
   contractors and project owners.

   SOURCE OF TRUTH: the Construction OS film script and brief
   (Videos/adarsh-video/adarsh-film: src/script.ts, brief/CONTENT.md) and
   the Arinox construction blueprint. This page follows the film's own
   order: six businesses in one → where projects leak → the golden thread
   → control → beyond automation. Use only facts from those sources; no invented
   statistics. Dashboard numbers are ILLUSTRATIVE sample data and are
   tagged as such on the page. Nothing client-specific (names, real
   figures) belongs here.
   ──────────────────────────────────────────────────────────── */

export const constructionSuite = {
  id: 'construction',
  name: 'Construction OS',
  overline: 'Industry suite · Construction',
  tagline: 'One chain from land to the bank entry.',
  lead: 'Every project is really six businesses in one: land, contracts, approvals, sales, site work and money. Construction OS, powered by KOGO, connects them in one chain where every link carries proof. AI agents handle the routine. People handle the exceptions.',
  hero: {
    h1Lead: 'Construction',
    h1Accent: 'OS.',
  },
  systems: {
    label: 'Six businesses in one project',
    note: 'one chain, every link carries proof',
    footer: 'Each one lives in its own system, team and spreadsheet today.',
    items: [
      { n: '01', t: 'Land', icon: 'MapPin', stage: 'JDA · title · landowners' },
      { n: '02', t: 'Contracts', icon: 'FileSignature', stage: 'Obligations to payment' },
      { n: '03', t: 'Approvals', icon: 'ShieldCheck', stage: 'Validities · conditions' },
      { n: '04', t: 'Sales', icon: 'Handshake', stage: 'Leads to possession' },
      { n: '05', t: 'Site work', icon: 'HardHat', stage: 'Progress · materials · bills' },
      { n: '06', t: 'Money', icon: 'IndianRupee', stage: 'Banks · escrow · collections' },
    ],
  },
  gap: {
    label: 'Where projects leak',
    titleLead: 'Nothing links a clause, a photo,',
    titleAccent: 'an invoice and a bank entry.',
    titleRest: '',
    note: 'Here is what most projects look like today. The root cause is the same everywhere, so people fill every gap.',
    watch: {
      label: 'Most projects today',
      rows: [
        { t: 'Contracts', d: 'sit in files, tracked from memory and sheets' },
        { t: 'Approvals', d: 'expire quietly; conditions are tracked by individuals' },
        { t: 'Marketing', d: 'spend is hard to trace to a booking' },
        { t: 'Leads', d: 'from portals, brokers and walk-ins wait for call-backs' },
        { t: 'Deliveries', d: 'PO, challan, GRN and invoice are matched by hand' },
        { t: 'Dues', d: 'are chased by phone, lender follow-ups depend on people' },
      ],
    },
    multipliedNote: 'Site updates arrive late, on WhatsApp. Lessons live in people\u2019s heads.',
  },
  /* The golden thread, the five rules and the agents (film scene "idea"). */
  thread: {
    label: 'The golden thread',
    titleLead: 'One chain from land to the bank entry,',
    titleAccent: 'every link carrying proof.',
    nodes: [
      'Land / JDA',
      'Project & unit',
      'Contract',
      'Obligation',
      'Milestone / WBS',
      'Site evidence',
      'Certification',
      'Invoice / demand',
      'Payment',
      'Bank reconciled',
    ],
    rulesLabel: 'Five rules, enforced by the system',
    rules: [
      'Every obligation is data',
      'Every event has proof',
      'Every rupee has a parent',
      'AI runs the routine',
      'People own exceptions',
    ],
    agentsCount: 25,
    agentsLine: 'agents, each owning one outcome: contracts, approvals, sales, site evidence, procurement, collections, treasury, quality and more.',
  },
  /* Control by design (film scene "control"). */
  control: {
    label: 'Control by design',
    titleLead: 'AI runs routine work on its own.',
    titleAccent: 'People decide what matters.',
    levels: [
      { l: 'L0', t: 'Fully autonomous', d: 'Capture, matching, reminders, reports and queries. Logged.' },
      { l: 'L1', t: 'Act, then notify', d: 'Demand notes on certified stages, payments within a limit. Owner notified, reversible.' },
      { l: 'L2', t: 'Approve to execute', d: 'Payments above limit, PO awards, bill certification, escrow withdrawals. One tap.' },
      { l: 'L3', t: 'Human decides, AI advises', d: 'Land deals, pricing, settlements, disputes. A memo with evidence and options.' },
    ],
    rule: 'No money moves without a matched contract line, verified evidence and an approval under your delegation of authority. Thresholds are set by your leadership and can be tightened at any time.',
  },
  /* Beyond automation (film scene "beyond"). */
  beyond: {
    label: 'Beyond automation',
    titleLead: 'Six bold moves',
    titleAccent: 'beyond the routine.',
    items: [
      { n: '01', icon: 'Cuboid', t: 'Living digital twin', d: 'A 3D replica of every project, kept true by drones, photos and sensors.' },
      { n: '02', icon: 'Glasses', t: 'Immersive Experience Centre', d: 'Buyers walk the exact unit before it exists.' },
      { n: '03', icon: 'MonitorPlay', t: 'Command Centre', d: 'Every site, rupee and risk from one room, with camera AI on safety.' },
      { n: '04', icon: 'FileCheck2', t: 'Paperless legal and approvals office', d: 'Agreements drafted from a clause library; lawyers see only deviations.' },
      { n: '05', icon: 'Megaphone', t: 'AI growth engine', d: 'Campaigns, voice agents and brokers tuned to cost per booking.' },
      { n: '06', icon: 'BrainCircuit', t: 'Knowledge Brain', d: 'Decades of drawings and lessons, searchable. Every project starts smarter.' },
    ],
  },
  /* The film (YouTube, Arinox AI channel). The hero visual: a poster that opens a theatre view. */
  film: {
    youtubeId: 'BbSZx4JNpnQ',
    videoTitle: 'Construction OS by Arinox AI: land to handover',
    poster: '/images/industries/construction-film-poster.jpg',
  },
  request: {
    label: 'The deck',
    title: 'Everything else is in the deck.',
    note: 'The six businesses, the twenty-five agents, the dashboards, the connectors and how a deployment runs. Tell us where to send it — a person from the team emails your copy shortly.',
    formLabel: 'Request the deck',
    success: 'Request received — we’ll email your copy of the deck shortly. It comes from a person, not a mailing robot.',
    asset: 'construction-os', // asset key the server maps to the deck template
    ctaButton: 'Request the deck',
    autoReply: {
      // Server-owned email template id (server/src/utils/autoReplies.js);
      // the copy below is for the page only - keep the two in sync.
      id: 'construction-os-deck',
      subject: 'Your Construction OS deck',
      body: 'Thank you for requesting the Construction OS deck. We’ll email your copy shortly.',
      steps: [
        'The team will follow up soon',
        'If it helps, we map your first 2–3 systems to connect on a call',
      ],
      asset: { name: 'Construction OS deck (PDF)' },
    },
  },
};
