import type { GameConfig, Question, QuestionType } from '../types';

export interface QuestionIssue {
  field: string;
  message: string;
}

const TYPES: readonly QuestionType[] = ['multiple-choice', 'true-false'];

/** Validates one question against the current config. Pure; used by the editor and the importer. */
export function validateQuestion(q: Question, config: Pick<GameConfig, 'categories' | 'difficulties'>): QuestionIssue[] {
  const issues: QuestionIssue[] = [];
  const need = (field: string, ok: boolean, message: string) => {
    if (!ok) issues.push({ field, message });
  };
  need('id', typeof q.id === 'string' && q.id.trim() !== '', 'Thiếu mã câu hỏi (id).');
  need('title', typeof q.title === 'string' && q.title.trim() !== '', 'Thiếu tiêu đề thẻ.');
  need('question', typeof q.question === 'string' && q.question.trim() !== '', 'Thiếu nội dung câu hỏi.');
  need('type', TYPES.includes(q.type), 'Loại câu hỏi không hợp lệ (multiple-choice hoặc true-false).');
  need('categoryId', config.categories.some((c) => c.id === q.categoryId), `Chủ đề "${q.categoryId}" không tồn tại.`);
  need('difficultyId', config.difficulties.some((d) => d.id === q.difficultyId), `Độ khó "${q.difficultyId}" không tồn tại.`);

  const options = Array.isArray(q.options) ? q.options : [];
  need('options', options.length >= 2, 'Cần ít nhất 2 phương án.');
  if (q.type === 'true-false') need('options', options.length === 2, 'Câu Đúng/Sai phải có đúng 2 phương án.');
  options.forEach((o, i) => need(`options.${i}`, typeof o?.text === 'string' && o.text.trim() !== '', `Phương án ${i + 1} đang trống.`));
  const ids = options.map((o) => o?.id);
  need('options', new Set(ids).size === ids.length, 'Mã phương án bị trùng.');

  const correct = Array.isArray(q.correctOptionIds) ? q.correctOptionIds : [];
  need('correctOptionIds', correct.length >= 1, 'Chưa chọn đáp án đúng.');
  // The answer UI is single-select, so a question with several correct ids could never be answered correctly.
  need('correctOptionIds', correct.length <= 1, 'Mỗi câu chỉ được có đúng 1 đáp án đúng.');
  need('correctOptionIds', correct.every((id) => ids.includes(id)), 'Đáp án đúng không khớp phương án nào.');
  return issues;
}

/** Fills defaults for fields an import file may omit, without guessing required content. */
export function normalizeQuestion(raw: unknown): Question {
  const r = (raw ?? {}) as Partial<Question> & Record<string, unknown>;
  const type: QuestionType = r.type === 'true-false' ? 'true-false' : 'multiple-choice';
  return {
    id: String(r.id ?? '').trim(),
    title: String(r.title ?? '').trim(),
    teaser: r.teaser ? String(r.teaser) : undefined,
    categoryId: String(r.categoryId ?? ''),
    difficultyId: String(r.difficultyId ?? ''),
    type,
    question: String(r.question ?? '').trim(),
    options: Array.isArray(r.options) ? r.options.map((o, i) => ({ id: String(o?.id ?? `opt-${i + 1}`), text: String(o?.text ?? '') })) : [],
    correctOptionIds: Array.isArray(r.correctOptionIds) ? r.correctOptionIds.map(String) : [],
    explanation: r.explanation ? String(r.explanation) : undefined,
    tags: Array.isArray(r.tags) ? r.tags.map(String) : [],
    enabled: r.enabled !== false,
    isSample: r.isSample === true ? true : undefined,
  };
}

export interface ImportRow {
  index: number;
  question: Question;
  issues: QuestionIssue[];
  duplicateOf?: 'file' | 'bank';
}

export interface ImportResult {
  rows: ImportRow[];
  fatal: string | null;
}

/** Parses a JSON question bank (array or { questions: [...] }). Invalid rows are reported, never dropped silently. */
export function parseQuestionImport(
  text: string,
  config: Pick<GameConfig, 'categories' | 'difficulties'>,
  existing: readonly Question[],
): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { rows: [], fatal: 'File không phải JSON hợp lệ.' };
  }
  const list = Array.isArray(data) ? data : (data as { questions?: unknown })?.questions;
  if (!Array.isArray(list)) return { rows: [], fatal: 'Không tìm thấy danh sách câu hỏi (mảng hoặc trường "questions").' };

  const existingIds = new Set(existing.map((q) => q.id));
  const seen = new Set<string>();
  const rows = list.map((raw, index) => {
    const question = normalizeQuestion(raw);
    const issues = validateQuestion(question, config);
    let duplicateOf: ImportRow['duplicateOf'];
    if (seen.has(question.id)) {
      duplicateOf = 'file';
      issues.push({ field: 'id', message: `Mã "${question.id}" bị trùng trong file.` });
    } else if (existingIds.has(question.id)) {
      duplicateOf = 'bank';
    }
    seen.add(question.id);
    return { index, question, issues, duplicateOf };
  });
  return { rows, fatal: null };
}

export function nextQuestionId(existing: readonly Question[]): string {
  let max = 0;
  for (const q of existing) {
    const m = /^q-(\d+)$/.exec(q.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  let n = max + 1;
  const ids = new Set(existing.map((q) => q.id));
  while (ids.has(`q-${String(n).padStart(3, '0')}`)) n++;
  return `q-${String(n).padStart(3, '0')}`;
}

export function blankQuestion(id: string, config: Pick<GameConfig, 'categories' | 'difficulties'>): Question {
  return {
    id,
    title: '',
    teaser: '',
    categoryId: config.categories[0]?.id ?? '',
    difficultyId: config.difficulties[0]?.id ?? '',
    type: 'multiple-choice',
    question: '',
    options: [1, 2, 3, 4].map((i) => ({ id: `${id}-o${i}`, text: '' })),
    correctOptionIds: [],
    explanation: '',
    tags: [],
    enabled: true,
  };
}

/** Changes a new question's id and keeps option ids (and the correct answer) derived from it in sync. */
export function renameQuestion(q: Question, nextId: string): Question {
  const prefix = `${q.id}-`;
  const map = new Map(q.options.map((o) => [o.id, o.id.startsWith(prefix) ? `${nextId}-${o.id.slice(prefix.length)}` : o.id]));
  return {
    ...q,
    id: nextId,
    options: q.options.map((o) => ({ ...o, id: map.get(o.id) ?? o.id })),
    correctOptionIds: q.correctOptionIds.map((id) => map.get(id) ?? id),
  };
}

/** Options for a true/false question; ids are derived from the question id. */
export function trueFalseOptions(id: string) {
  return [
    { id: `${id}-true`, text: 'ĐÚNG' },
    { id: `${id}-false`, text: 'SAI' },
  ];
}
