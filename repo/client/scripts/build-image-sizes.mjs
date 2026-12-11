/* Builds src/data/imageSizes.json: the intrinsic width and height of every
   image under public/, keyed by its served path ("/images/logos/ibm.svg").
   <Img> (components/ui/Img.jsx) reads it to put explicit width/height on
   every <img>, so the browser reserves the box before the file arrives (no
   layout shift; Lighthouse "image elements have explicit width and height").
   Runs before every build (npm "prebuild"). Dependency-free: reads only the
   file headers it needs. Do not edit the JSON by hand. */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, extname, sep } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const out = join(root, 'src', 'data', 'imageSizes.json');

const png = (b) => (b.toString('ascii', 12, 16) === 'IHDR' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null);

function jpeg(b) {
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    // SOF0..SOF15, excluding DHT (C4), JPG (C8) and DAC (CC)
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

function webp(b) {
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') {
    const n = b.readUInt32LE(21);
    return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1];
  }
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  return null;
}

/* AVIF/HEIF: the primary image's size is in the 'ispe' property box. */
function avif(b) {
  const i = b.indexOf('ispe');
  return i < 0 ? null : [b.readUInt32BE(i + 8), b.readUInt32BE(i + 12)];
}

function svg(b) {
  const head = b.toString('utf8', 0, Math.min(b.length, 4096));
  const tag = head.match(/<svg\b[^>]*>/i)?.[0];
  if (!tag) return null;
  const num = (name) => {
    const v = tag.match(new RegExp(`\\s${name}\\s*=\\s*["']\\s*([\\d.]+)(px)?\\s*["']`, 'i'));
    return v ? parseFloat(v[1]) : null;
  };
  const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  const w = num('width') ?? (vb && parseFloat(vb[1]));
  const h = num('height') ?? (vb && parseFloat(vb[2]));
  return w && h ? [Math.round(w), Math.round(h)] : null;
}

const readers = { '.png': png, '.jpg': jpeg, '.jpeg': jpeg, '.webp': webp, '.avif': avif, '.svg': svg };

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

const sizes = {};
for (const file of walk(pub)) {
  const read = readers[extname(file).toLowerCase()];
  if (!read) continue;
  let dim = null;
  try { dim = read(readFileSync(file)); } catch { /* unreadable header: skip */ }
  if (dim && dim[0] > 0 && dim[1] > 0) sizes['/' + relative(pub, file).split(sep).join('/')] = dim;
}

const sorted = Object.fromEntries(Object.keys(sizes).sort().map((k) => [k, sizes[k]]));
writeFileSync(out, JSON.stringify(sorted, null, 0).replace(/\],/g, '],\n') + '\n');
console.log(`imageSizes.json: ${Object.keys(sorted).length} images`);
