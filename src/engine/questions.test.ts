import { describe, expect, it } from 'vitest';
import { defaultConfig } from '../config/preset';
import { sampleQuestions } from '../data/questions';
import { blankQuestion, nextQuestionId, parseQuestionImport, renameQuestion, trueFalseOptions, validateQuestion } from './questions';

describe('question validation', () => {
  it('accepts every sample question', () => {
    for (const q of sampleQuestions) expect(validateQuestion(q, defaultConfig)).toEqual([]);
  });

  it('reports missing content and answers', () => {
    const issues = validateQuestion(blankQuestion('q-x', defaultConfig), defaultConfig);
    const fields = issues.map((i) => i.field);
    expect(fields).toContain('title');
    expect(fields).toContain('question');
    expect(fields).toContain('correctOptionIds');
  });

  it('rejects more than one correct answer (the UI is single-select)', () => {
    const q = sampleQuestions[0];
    const multi = { ...q, correctOptionIds: [q.options[0].id, q.options[1].id] };
    expect(validateQuestion(multi, defaultConfig).some((i) => i.field === 'correctOptionIds')).toBe(true);
    const { rows } = parseQuestionImport(JSON.stringify([multi]), defaultConfig, []);
    expect(rows[0].issues.length).toBeGreaterThan(0);
  });

  it('renaming a new question keeps option ids and the correct answer in sync', () => {
    const q = { ...blankQuestion('q-100', defaultConfig), title: 'T', question: 'Q' };
    const filled = { ...q, options: q.options.map((o, i) => ({ ...o, text: `opt ${i}` })), correctOptionIds: ['q-100-o3'] };
    const renamed = renameQuestion(filled, 'q-200');
    expect(renamed.options.map((o) => o.id)).toEqual(['q-200-o1', 'q-200-o2', 'q-200-o3', 'q-200-o4']);
    expect(renamed.correctOptionIds).toEqual(['q-200-o3']);
    expect(validateQuestion(renamed, defaultConfig)).toEqual([]);
    const tf = renameQuestion({ ...filled, type: 'true-false', options: trueFalseOptions('q-100'), correctOptionIds: ['q-100-true'] }, 'q-x');
    expect(tf.correctOptionIds).toEqual(['q-x-true']);
  });

  it('rejects unknown categories', () => {
    const q = { ...sampleQuestions[0], categoryId: 'nope' };
    expect(validateQuestion(q, defaultConfig).some((i) => i.field === 'categoryId')).toBe(true);
  });
});

describe('import', () => {
  it('reports invalid JSON', () => {
    expect(parseQuestionImport('{oops', defaultConfig, []).fatal).not.toBeNull();
  });

  it('keeps invalid rows with their index and flags duplicates', () => {
    const good = sampleQuestions[0];
    const text = JSON.stringify({ questions: [good, { id: 'bad' }, good] });
    const { rows } = parseQuestionImport(text, defaultConfig, []);
    expect(rows).toHaveLength(3);
    expect(rows[0].issues).toEqual([]);
    expect(rows[1].issues.length).toBeGreaterThan(0);
    expect(rows[2].duplicateOf).toBe('file');
  });

  it('marks ids that already exist in the bank', () => {
    const { rows } = parseQuestionImport(JSON.stringify([sampleQuestions[1]]), defaultConfig, sampleQuestions);
    expect(rows[0].duplicateOf).toBe('bank');
    expect(rows[0].issues).toEqual([]);
  });
});

describe('ids', () => {
  it('generates the next free id', () => {
    expect(nextQuestionId(sampleQuestions)).toBe('q-017');
  });
});
