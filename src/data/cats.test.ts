import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultConfig } from '../config/preset';
import credits from './cats.credits.json';

const CATS = credits as Record<string, { file: string; author: string; license: string; source: string }>;

describe('cat images', () => {
  it('every photo referenced by the preset exists and is credited', () => {
    const used = [
      ...defaultConfig.teams.map((t) => t.avatar),
      ...defaultConfig.categories.map((c) => c.image),
      ...Object.values(defaultConfig.mascot),
      ...defaultConfig.reactions.correct,
      ...defaultConfig.reactions.incorrect,
    ].filter((x): x is string => Boolean(x));
    for (const id of used) {
      expect(CATS[id], `missing credit for "${id}"`).toBeDefined();
      expect(existsSync(`public/cats/${CATS[id].file}`), `missing file for "${id}"`).toBe(true);
    }
  });

  it('every bundled photo has author, license and source', () => {
    for (const [id, c] of Object.entries(CATS)) {
      expect(c.license, id).toMatch(/CC|Public domain|OGL/i);
      expect(c.source, id).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(c.author.length, id).toBeGreaterThan(0);
    }
  });
});
