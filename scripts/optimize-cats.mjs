// Converts public/cats/*.jpg|png to 480px-wide WebP and removes the originals.
// Usage: node scripts/optimize-cats.mjs
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const DIR = 'public/cats';
const CREDITS = 'src/data/cats.credits.json';
const credits = JSON.parse(await readFile(CREDITS, 'utf8'));

for (const name of await readdir(DIR)) {
  if (!/\.(jpe?g|png)$/i.test(name)) continue;
  const out = name.replace(/\.(jpe?g|png)$/i, '.webp');
  const buf = await sharp(join(DIR, name)).rotate().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
  await writeFile(join(DIR, out), buf);
  await rm(join(DIR, name));
  for (const c of Object.values(credits)) if (c.file === name) c.file = out;
  console.log(`${name} -> ${out} (${Math.round(buf.length / 1024)} KB)`);
}
await writeFile(CREDITS, JSON.stringify(credits, null, 2) + '\n');
