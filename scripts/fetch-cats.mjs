// Downloads freely licensed cat (meme) photos from Wikimedia Commons into public/cats/
// and writes src/data/cats.credits.json with author + license for attribution.
// Usage: node scripts/fetch-cats.mjs   (re-runs only fetch missing slots)
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const OUT = 'public/cats';
const CREDITS = 'src/data/cats.credits.json';
const UA = 'Quet60-ClassroomGame/0.1 (educational, offline bundle)';

// slot id -> Commons search query, or an exact "File:..." title.
const SLOTS = {
  grumpy: 'File:Grumpy Cat (14556024763) (cropped).jpg',
  grumpy2: 'File:Grumpy Cat by Gage Skidmore.jpg',
  blep: 'File:Blep (53466522298).jpg',
  longcat: 'cat stretching long',
  yawn: 'cat yawning mouth open',
  loaf: 'cat loaf sitting',
  sleepy: 'cat sleeping funny',
  stare: 'cat eyes close-up',
  kitten: 'kitten face close',
  box: 'cat in cardboard box',
  orange: 'orange tabby cat face',
  black: 'black cat yellow eyes',
  tuxedo: 'tuxedo cat',
  siamese: 'Siamese cat',
  fluffy: 'fluffy persian cat face',
  scottish: 'Scottish Fold',
  sphynx: 'sphynx cat',
  laptop: 'cat on laptop keyboard',
  // Famous / meme cats (exact files, freely licensed).
  lilbub: 'File:Lil-Bub-2013 (cropped).jpg',
  larry: 'File:Larry Chief Mouser (cropped).jpg',
  sunglasses: 'File:Cat wearing sunglasses.jpg',
  smile: 'File:So happy smiling cat.jpg',
  crying: 'File:Cat crying (Lolcat).jpg',
  calmdown: 'File:Lolcat - calm down.jpg',
  help: 'File:Lolcat Help!.jpg',
  getyou: "File:Lolcat - I'll get you for this.png",
  joinyou: 'File:Lolcat May I Join You.jpg',
  folder: 'File:Lolcat in folder.jpg',
  keyboard: 'File:Wikicat-keyboard.jpeg',
};

const OK_LICENSE = /^(CC0|CC BY(-SA)? [0-9.]+|Public domain|PD|OGL)/i;
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const IIPROP = '&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=640&iiextmetadatafilter=LicenseShortName|Artist';

async function getJson(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      await sleep(2000 * (i + 1));
    }
  }
  throw new Error('rate limited');
}

function candidates(json, requireCatTitle, minSide = 400) {
  return Object.values(json.query?.pages ?? {})
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => ({ title: p.title, info: p.imageinfo?.[0] }))
    .filter(({ title }) => !requireCatTitle || (/cat|kitten|kitty|felis/i.test(title) && !/catalog|cathedral|catholic|category/i.test(title)))
    .filter(({ info }) => info && /jpeg|png|webp/.test(info.mime) && info.width >= minSide && info.height >= minSide)
    .filter(({ info }) => OK_LICENSE.test(info.extmetadata?.LicenseShortName?.value ?? ''));
}

async function find(q) {
  if (q.startsWith('File:')) {
    const json = await getJson(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(q)}${IIPROP}`);
    // Hand-picked files: allow smaller originals.
    return candidates(json, false, 300);
  }
  const json = await getJson(
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search' +
      `&gsrsearch=${encodeURIComponent(`filetype:bitmap ${q}`)}&gsrnamespace=6&gsrlimit=12${IIPROP}`,
  );
  return candidates(json, true);
}

await mkdir(OUT, { recursive: true });
const credits = existsSync(CREDITS) ? JSON.parse(await readFile(CREDITS, 'utf8')) : {};
const used = new Set(Object.values(credits).filter((c) => existsSync(join(OUT, c.file))).map((c) => `File:${c.title}`));

for (const [slot, q] of Object.entries(SLOTS)) {
  if (credits[slot] && existsSync(join(OUT, credits[slot].file))) continue;
  try {
    const pick = (await find(q)).find((h) => !used.has(h.title));
    if (!pick) {
      console.warn(`x ${slot}: no licensed match`);
      continue;
    }
    used.add(pick.title);
    const img = await fetch(pick.info.thumburl, { headers: { 'User-Agent': UA } });
    if (!img.ok) throw new Error(`HTTP ${img.status}`);
    const ext = pick.info.mime.includes('png') ? 'png' : 'jpg';
    const file = `${slot}.${ext}`;
    await writeFile(join(OUT, file), Buffer.from(await img.arrayBuffer()));
    credits[slot] = {
      file,
      title: pick.title.replace(/^File:/, ''),
      author: strip(pick.info.extmetadata?.Artist?.value) || 'Không rõ',
      license: pick.info.extmetadata.LicenseShortName.value,
      source: pick.info.descriptionurl,
    };
    console.log(`ok ${slot}: ${credits[slot].title} (${credits[slot].license})`);
  } catch (e) {
    console.warn(`x ${slot}: ${e.message}`);
  }
  await sleep(1200);
}

const ordered = Object.fromEntries(Object.keys(SLOTS).filter((k) => credits[k]).map((k) => [k, credits[k]]));
await writeFile(CREDITS, JSON.stringify(ordered, null, 2) + '\n');
console.log(`${Object.keys(ordered).length} images in ${OUT}`);
