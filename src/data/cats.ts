import credits from './cats.credits.json';

export interface CatCredit {
  file: string;
  title: string;
  author: string;
  license: string;
  source: string;
}

/** Bundled, freely licensed cat photos (Wikimedia Commons). See `scripts/fetch-cats.mjs`. */
export const CATS = credits as Record<string, CatCredit>;
export type CatId = string;

const POOL = Object.keys(CATS);

export function catSrc(id: CatId | undefined): string | null {
  const c = id ? CATS[id] : undefined;
  return c ? `${import.meta.env.BASE_URL}cats/${c.file}` : null;
}

/** Stable cat for anything without an explicit avatar (e.g. newly added teams). */
export function catFor(key: string): CatId {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return POOL[h % POOL.length];
}
