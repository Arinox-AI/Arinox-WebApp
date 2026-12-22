/*
 * Deletes résumés older than 3 months from the Supabase 'resumes' bucket and
 * clears the link to them on the application. The application itself stays.
 *
 * Look first:  node scripts/delete-old-resumes.cjs
 * Delete:      node scripts/delete-old-resumes.cjs --delete
 * Settings come from server/.env, or: ENV_FILE=/path/to/.env node …
 */
require('dotenv').config({ path: process.env.ENV_FILE || require('path').join(__dirname, '../.env') });

const BUCKET = 'resumes';
const PAGE = 100;

const threeMonthsAgo = (now = new Date()) => {
  const d = new Date(now);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - 3);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
};

const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

async function run(supabase, { remove = false, now = new Date(), log = console.log } = {}) {
  const cutoff = threeMonthsAgo(now);
  const bucket = supabase.storage.from(BUCKET);
  const old = [];
  for (let offset = 0; ; offset += PAGE) {
    const page = must(await bucket.list('', { limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } }));
    old.push(...page.filter((f) => f.id && f.created_at && new Date(f.created_at) < cutoff));
    if (page.length < PAGE) break;
  }
  log(`${old.length} résumé(s) from before ${cutoff.toISOString().slice(0, 10)}`);
  old.forEach((f) => log(`  ${f.created_at.slice(0, 10)}  ${f.name}`));
  if (!remove) { log('\nNothing was deleted. Add --delete to delete these for good.'); return { found: old.length, deleted: 0 }; }

  let deleted = 0;
  for (let i = 0; i < old.length; i += PAGE) {
    const names = old.slice(i, i + PAGE).map((f) => f.name);
    const gone = must(await bucket.remove(names)).map((f) => f.name);
    deleted += gone.length;
    if (gone.length) must(await supabase.from('JobApplications').update({ resumePath: null, resumeName: null }).in('resumePath', gone));
  }
  log(`\nDeleted ${deleted} of ${old.length}.`);
  return { found: old.length, deleted };
}

module.exports = { run, threeMonthsAgo };

if (require.main === module) {
  run(require('../src/config/supabase'), { remove: process.argv.includes('--delete') })
    .then((r) => { if (process.argv.includes('--delete') && r.deleted !== r.found) process.exitCode = 1; })
    .catch((err) => { console.error('Stopped:', err.message); process.exitCode = 1; });
}
