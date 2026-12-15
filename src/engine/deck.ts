import type { AnswerOption, Id, Question } from '../types';
import { createRng, shuffle } from './random';

export interface DeckOptions {
  seed: number;
  /** Questions already answered earlier in this game (unique-across-game policy). */
  excludeIds?: readonly Id[];
}

/** Builds the ordered list of question ids for one turn. Disabled and used questions are excluded. */
export function buildDeck(questions: readonly Question[], { seed, excludeIds = [] }: DeckOptions): Id[] {
  const excluded = new Set(excludeIds);
  const pool = questions.filter((q) => q.enabled && !excluded.has(q.id)).map((q) => q.id);
  return shuffle(pool, createRng(seed));
}

export function countAvailable(questions: readonly Question[], excludeIds: readonly Id[]): number {
  const excluded = new Set(excludeIds);
  let n = 0;
  for (const q of questions) if (q.enabled && !excluded.has(q.id)) n++;
  return n;
}

/** Returns option ids in display order. Correctness is always checked by id, never by position. */
export function orderOptions(question: Question, seed: number, shuffleEnabled: boolean): Id[] {
  const ids = question.options.map((o) => o.id);
  if (!shuffleEnabled || question.type === 'true-false') return ids;
  return shuffle(ids, createRng(seed ^ hash(question.id)));
}

export function resolveOptions(question: Question, order: readonly Id[]): AnswerOption[] {
  const byId = new Map(question.options.map((o) => [o.id, o]));
  return order.map((id) => byId.get(id)).filter((o): o is AnswerOption => Boolean(o));
}

export function optionLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
