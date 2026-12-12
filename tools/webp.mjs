// Makes WebP copies of every photo in public/images, in the widths the pages ask for.
// Tiles (name-t.jpg, 800 wide): name-t.webp, name-t-480.webp and name-t-680.webp.
// Other photos: name.webp, plus name-640/-768/-960.webp when the photo is wider.
// Runs before every build; a WebP that is newer than its JPG is left alone.
import sharp from 'sharp';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = 'public/images';
let made = 0;
async function out(src, dest, width) {
  if (existsSync(dest) && statSync(dest).mtimeMs >= statSync(src).mtimeMs) return;
  let img = sharp(src);
  if (width) img = img.resize({ width, withoutEnlargement: true });
  await img.webp({ quality: 66, effort: 6 }).toFile(dest);
  made++;
}
async function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { await walk(p); continue; }
    if (!/\.jpe?g$/i.test(f)) continue;
    const base = p.replace(/\.jpe?g$/i, '');
    await out(p, `${base}.webp`);
    if (/-t$/.test(base)) { for (const w of [480, 680]) await out(p, `${base}-${w}.webp`, w); continue; }
    const { width } = await sharp(p).metadata();
    for (const w of [640, 768, 960]) if (width > w) await out(p, `${base}-${w}.webp`, w);
  }
}
await walk(root);
console.log(`webp: ${made} file(s) made`);
