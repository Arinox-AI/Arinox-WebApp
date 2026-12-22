const supabase = require('../config/supabase');

/* Site health: errors and speed figures from real visits (client/src/lib/siteHealth.js)
 * and what the browser's content rules would have blocked (CSP reports).
 * Every error and block is written to the function log; everything is also saved
 * to "SiteReports" when that table exists (scripts/create-site-reports-table.sql).
 * No IP address, cookie or identifier is kept. Always 204, so a database outage
 * never reaches the visitor. */
const RETENTION_DAYS = 90;

const text = (v, most) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' | ').slice(0, most) : '');
const pathOf = (v) => {
  const p = text(v, 300).split(/[?#]/)[0];
  return p.startsWith('/') ? p : null;
};
const figure = (v, most) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= most ? v : null);

const save = async (rows) => {
  if (!supabase || !rows.length) return;
  try {
    const { error } = await supabase.from('SiteReports').insert(rows);
    if (error) return;
    // Old rows go now and then, not on every visit
    if (Math.random() < 0.02) {
      const cutoff = new Date(Date.now() - RETENTION_DAYS * 86400000).toISOString();
      await supabase.from('SiteReports').delete().lt('createdAt', cutoff);
    }
  } catch { /* best effort: the log line above is already written */ }
};

const recordReport = async (req, res) => {
  const b = req.body || {};
  const path = pathOf(b.path);
  if (path && b.kind === 'error' && text(b.message, 1)) {
    const row = { kind: 'error', path, message: text(b.message, 300), detail: { where: text(b.where, 20), stack: text(b.stack, 900), browser: text(req.get('user-agent'), 200) } };
    console.error('[site-error]', JSON.stringify(row));
    await save([row]);
  } else if (path && b.kind === 'speed') {
    const detail = { lcp: figure(b.lcp, 120000), cls: figure(b.cls, 100), inp: figure(b.inp, 120000), small: b.small === true };
    if (detail.lcp === null) return res.status(400).json({ success: false, message: 'Invalid report.' });
    await save([{ kind: 'speed', path, message: null, detail }]);
  } else {
    return res.status(400).json({ success: false, message: 'Invalid report.' });
  }
  return res.status(204).end();
};

/* Browsers send either { "csp-report": {…} } or a list of reports */
const recordBlocked = async (req, res) => {
  const list = Array.isArray(req.body) ? req.body.filter((r) => r?.type === 'csp-violation').map((r) => r.body) : [req.body?.['csp-report']];
  const rows = [];
  for (const r of list.filter(Boolean).slice(0, 10)) {
    const blocked = text(r['blocked-uri'] ?? r.blockedURL, 300).split(/[?#]/)[0];
    const source = text(r['source-file'] ?? r.sourceFile, 300).split(/[?#]/)[0];
    if (!blocked || /-extension/.test(blocked + source)) continue; // the visitor's own add-ons
    let path = null;
    try { path = new URL(r['document-uri'] ?? r.documentURL).pathname.slice(0, 300); } catch { /* no page address */ }
    rows.push({ kind: 'blocked', path, message: blocked, detail: { rule: text(r['effective-directive'] ?? r['violated-directive'] ?? r.effectiveDirective, 60), source } });
  }
  rows.forEach((row) => console.warn('[site-blocked]', JSON.stringify(row)));
  await save(rows);
  return res.status(204).end();
};

module.exports = { recordReport, recordBlocked, RETENTION_DAYS };
