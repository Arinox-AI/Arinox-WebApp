/* Tell Bing (and every IndexNow partner) which URLs changed, so Copilot and
   other Bing-fed answer engines re-fetch them. Run AFTER deploying: the key
   file at https://www.arinox.ai/<key>.txt must already be live.
     node client/scripts/indexnow.mjs            -> submits every sitemap URL
     node client/scripts/indexnow.mjs /pricing   -> submits just those paths
   Public URLs only; nothing private is sent. */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HOST = 'www.arinox.ai';
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const keyFile = readdirSync(publicDir).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key file (<32 hex>.txt) in client/public');
const key = keyFile.replace('.txt', '');
if (readFileSync(join(publicDir, keyFile), 'utf8').trim() !== key) throw new Error('Key file content must equal its name');

let urlList = process.argv.slice(2).map((p) => `https://${HOST}${p.startsWith('/') ? p : `/${p}`}`);
if (!urlList.length) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const res = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs (200/202 = accepted)`);
process.exit(res.ok ? 0 : 1);
