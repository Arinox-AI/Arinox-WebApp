/* ─── Industries menu ───────────────────────────────────────
   The few fields the Nav and Footer menus need on every page: id, label,
   one-line note and icon. Kept apart from industryProfiles.js so the site
   shell does not pull the whole case-study data set into the entry bundle.
   industryProfiles.js merges these in; tests/industryMenu.test.js keeps the
   ids and labels in step with data/caseStudies.js `sectors`. */
export const industryMenu = [
  { id: 'bfsi', label: 'BFSI', line: 'Contact floor, tax data and expenses.', icon: 'Landmark' },
  { id: 'healthcare', label: 'Healthcare', line: 'Triage, claims and clinical knowledge.', icon: 'HeartPulse' },
  { id: 'manufacturing', label: 'Manufacturing', line: 'Forecasting, maintenance and scheduling.', icon: 'Factory' },
  { id: 'defence', label: 'Defence', line: 'Air-gapped awareness and threat detection.', icon: 'ShieldCheck' },
  { id: 'government', label: 'Government', line: 'Tenders, policy and public services.', icon: 'Building2' },
  { id: 'fmcg', label: 'FMCG', line: 'Demand, route-to-market and the shelf.', icon: 'ShoppingBasket' },
  { id: 'retail', label: 'Retail', line: 'Calls, incentives and store video.', icon: 'Store' },
];
