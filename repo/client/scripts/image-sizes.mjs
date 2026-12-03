// Writes src/data/imageSizes.json: the intrinsic pixel size of every raster/SVG
// under public/images, keyed by its public path ("/images/..."). <img> tags
// spread these as width/height so the browser reserves space before the file
// loads (no layout shift). Re-run after adding or replacing images:
//   node client/scripts/image-sizes.mjs   (from repo/)
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, extname, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', 'public');
const out = join(here, '..', 'src', 'data', 'imageSizes.json');

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const round = (n) => Math.round(Number(n));

function svgSize(buf) {
  const tag = buf.toString('utf8', 0, 2000).match(/<svg[^>]*>/i)?.[0];
  if (!tag) return null;
  const num = (attr) => {
    const m = tag.match(new RegExp(`\\s${attr}="([\\d.]+)(?:px)?"`));
    return m ? Number(m[1]) : null;
  };
  let w = num('width');
  let h = num('height');
  if (!w || !h) {
    const vb = tag.match(/viewBox="([^"]+)"/)?.[1]?.trim().split(/[\s,]+/).map(Number);
    if (vb && vb.length === 4) [, , w, h] = vb;
  }
  return w && h ? { width: round(w), height: round(h) } : null;
}

const pngSize = (b) => ({ width: b.readUInt32BE(16), height: b.readUInt32BE(20) });

function jpegSize(b) {
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i += 1; continue; }
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

function webpSize(b) {
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  return null;
}

const readers = { '.svg': svgSize, '.png': pngSize, '.jpg': jpegSize, '.jpeg': jpegSize, '.webp': webpSize };
const sizes = {};
const missed = [];
for (const file of walk(join(root, 'images')).sort()) {
  const read = readers[extname(file).toLowerCase()];
  if (!read) continue;
  const key = '/' + relative(root, file).split('\\').join('/');
  let size = null;
  try { size = read(readFileSync(file)); } catch { size = null; }
  if (size && size.width > 0 && size.height > 0) sizes[key] = size;
  else missed.push(key);
}
writeFileSync(out, JSON.stringify(sizes, null, 1) + '\n');
console.log(`image-sizes: ${Object.keys(sizes).length} images written${missed.length ? `, ${missed.length} unreadable: ${missed.join(', ')}` : ''}`);
