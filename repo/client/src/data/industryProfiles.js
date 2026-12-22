/* ─── Industry profiles ─────────────────────────────────────
   Editorial layer over data/caseStudies.js `sectors`: a headline, a
   one-line menu note and a summary per industry. Every claim here must be
   stated in that industry's case data; nothing beyond it. Deployment data
   (use cases, metrics, architecture) is read from caseStudies so it is
   never duplicated. `specialist-agents` is a product family, not an
   industry, so it is left out of the Industries menu. */
import { sectors, caseSlug, metricBasis } from './caseStudies.js';
import { industryMenu } from './industryMenu.js';

const menuOf = Object.fromEntries(industryMenu.map((m) => [m.id, m]));

const profiles = {
  bfsi: {
    h1Lead: 'Banking AI, already',
    h1Accent: 'in production.',
    meta: 'Private AI for banking and financial services: a live contact floor at a PSU bank, tax data retrieval and expense claims with an audit trail.',
    summary: 'Across banking and financial services: an AI-orchestrated contact floor live at a PSU bank, autonomous tax data retrieval for mortgage operations, and an expense agent that pushes approved claims straight into the ERP with an audit trail of every action.',
  },
  healthcare: {
    h1Lead: 'Clinical AI inside',
    h1Accent: 'the hospital network.',
    meta: 'Private AI agents for hospitals: patient queries handled inside the network, faster claims processing and clinical protocols with cited answers.',
    summary: 'Agents for hospitals and healthcare operations: first-touch patient queries handled inside the hospital network, claims processed at roughly double the throughput, and clinical protocols kept through staff turnover with every answer cited to its source.',
  },
  manufacturing: {
    h1Lead: 'From the demand forecast',
    h1Accent: 'to the plant floor.',
    meta: 'Private AI agents for manufacturers: demand forecasting, predictive maintenance, production scheduling and part-line processing at scale.',
    summary: 'Agents for factories and manufacturers: demand forecasting that cuts surplus inventory, predictive maintenance that flags drift before failure, constraint-aware production scheduling, and a multi-agent pipeline that processes 100K+ part lines without adding headcount.',
  },
  defence: {
    h1Lead: 'Intelligence that never',
    h1Accent: 'phones home.',
    meta: 'Air-gapped AI for defence: situational awareness, geospatial analysis on edge hardware, critical asset ledgers and drone threat detection.',
    summary: 'Built for classified, air-gapped networks with zero cloud dependency: multi-source situational awareness, geospatial analysis on edge hardware, a live ledger of critical assets, and drone threat detection that gives the operator a ranked, explainable read.',
    /* Keep to what the certificate says: a pilot, not a deployment. Never publish
       the certificate itself, and add no unit, system or personnel details. */
    record: {
      title: 'Pilot completed with the Indian Army.',
      /* The same fact as one sentence, for llms.txt */
      line: 'Arinox completed a pilot with the Indian Army. The Directorate General of Information Systems (DGIS) certified the successful pilot integration of its agentic AI platform.',
      logo: { src: '/images/logos/dark/indian-army.webp', alt: 'Indian Army' },
      facts: [
        { k: 'Certified by', v: 'Directorate General of Information Systems (DGIS)' },
        { k: 'What we piloted', v: 'Integration of our agentic AI platform' },
        { k: 'Result', v: 'Certified as successful' },
      ],
    },
  },
  government: {
    h1Lead: 'AI for tenders, policy',
    h1Accent: 'and public services.',
    meta: 'Private AI agents for public bodies: tender monitoring, policy precedents with cited answers and analytics across citizen databases.',
    summary: 'Agents for public bodies: round-the-clock tender monitoring with alerts within hours of publication, policy precedents kept through officer rotation with answers cited to source, and cross-department analytics across disconnected citizen databases.',
  },
  fmcg: {
    h1Lead: 'From the forecast',
    h1Accent: 'to the shelf.',
    meta: 'Private AI agents for FMCG: demand forecasting, distributor visibility, shelf and out-of-stock detection, and one governed data layer.',
    summary: 'Agents across the FMCG chain: demand forecasting and replenishment, live distributor visibility for route-to-market, outlet-level shelf and out-of-stock detection, and one governed data layer across seven-plus business units.',
  },
  retail: {
    h1Lead: 'Every call scored,',
    h1Accent: 'every camera put to work.',
    meta: 'Private AI agents for retail: every customer call scored, audited incentive payouts and existing CCTV turned into a decision layer.',
    summary: 'Agents for stores and contact centres: every customer call scored instead of a sample, incentive payouts computed with a full audit trail, and existing CCTV turned into a decision layer for staffing, service and sales.',
  },
};

/* Platform claims such as "100% on-premises", and bare zeros that need their story
   to make sense, are left out of the headline figures.
   Up to three real figures per industry (never "on request"), each tagged
   with its provenance so a benchmark is not read as a client result. */
const highlightsOf = (s) =>
  s.useCases
    .flatMap((c) => (c.metrics || []).filter((m) => m.basis !== 'on-request' && m.basis !== 'system' && !/on-prem|sovereign/i.test(m.label) && String(m.value).trim() !== '0').map((m) => ({ ...m, from: c.title })))
    .slice(0, 3)
    .map((m) => ({ ...m, tag: (metricBasis[m.basis] || {}).tag }));

export const industryList = sectors
  .filter((s) => profiles[s.id])
  .map((s) => ({ ...s, ...menuOf[s.id], ...profiles[s.id], highlights: highlightsOf(s) }));

export const getIndustry = (id) => industryList.find((s) => s.id === id);
export { caseSlug };
