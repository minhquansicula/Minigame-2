import { useEffect, useId, useRef, useState } from 'react';
import { CategoryArt } from '../../components/CategoryArt';
import { Icon } from '../../components/Icon';
import { catSrc } from '../../data/cats';
import { optionLabel } from '../../engine/deck';
import { renameQuestion, trueFalseOptions, validateQuestion } from '../../engine/questions';
import type { GameConfig, Question } from '../../types';

interface EditorProps {
  initial: Question | null;
  isNew: boolean;
  config: GameConfig;
  takenIds: ReadonlySet<string>;
  onSave: (q: Question) => void;
  onClose: () => void;
}

const field = 'w-full rounded-xl border-2 border-ink bg-surface px-3 py-2.5 text-base text-fg placeholder:text-muted/70';
const label = 'mb-1 block text-sm font-bold';

/** Modal form for one question. Validation runs live; Save stays enabled and focuses the first problem. */
export function QuestionEditor({ initial, isNew, config, takenIds, onSave, onClose }: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState<Question | null>(initial);
  const [tried, setTried] = useState(false);
  const uid = useId();

  useEffect(() => {
    setQ(initial);
    setTried(false);
    if (initial) dialog.current?.showModal();
    else dialog.current?.close();
  }, [initial]);

  if (!q) return <dialog ref={dialog} className="hidden" />;

  const issues = validateQuestion(q, config);
  if (isNew && takenIds.has(q.id)) issues.push({ field: 'id', message: 'Mã này đã được dùng.' });
  const errorFor = (f: string) => (tried ? issues.find((i) => i.field === f || i.field.startsWith(`${f}.`))?.message : undefined);
  const set = <K extends keyof Question>(k: K, v: Question[K]) => setQ({ ...q, [k]: v });
  const category = config.categories.find((c) => c.id === q.categoryId);
  const photo = catSrc(category?.image);

  const setType = (type: Question['type']) => {
    if (type === q.type) return;
    if (type === 'true-false') setQ({ ...q, type, options: trueFalseOptions(q.id), correctOptionIds: [] });
    else setQ({ ...q, type, options: [1, 2, 3, 4].map((i) => ({ id: `${q.id}-o${i}`, text: '' })), correctOptionIds: [] });
  };

  const addOption = () => {
    let n = q.options.length + 1;
    const ids = new Set(q.options.map((o) => o.id));
    while (ids.has(`${q.id}-o${n}`)) n++;
    set('options', [...q.options, { id: `${q.id}-o${n}`, text: '' }]);
  };

  const removeOption = (id: string) => {
    setQ({ ...q, options: q.options.filter((o) => o.id !== id), correctOptionIds: q.correctOptionIds.filter((x) => x !== id) });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (issues.length) {
      const first = issues[0].field.split('.')[0];
      dialog.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    onSave({ ...q, teaser: q.teaser?.trim() || undefined, explanation: q.explanation?.trim() || undefined });
  };

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto h-[min(92dvh,900px)] w-[min(96vw,1040px)] overflow-hidden rounded-panel border-[2.5px] border-ink bg-bg p-0 text-fg shadow-lift backdrop:bg-black/50"
    >
      <form onSubmit={submit} className="flex h-full flex-col" noValidate>
        <div className="flex items-center justify-between gap-3 border-b-[2.5px] border-ink bg-surface px-5 py-3">
          <h2 className="text-2xl font-extrabold">{isNew ? 'Thêm câu hỏi' : 'Sửa câu hỏi'}</h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="min-h-11 rounded-xl px-4 font-semibold hover:bg-surface-2">
              Huỷ
            </button>
            <button type="submit" className="btn-cta min-h-11 rounded-xl px-5 font-bold">
              Lưu câu hỏi
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto overscroll-contain p-5 md:grid-cols-[minmax(0,1fr)_260px]">
          <div className="flex flex-col gap-4">
            {tried && issues.length ? (
              <div role="alert" className="rounded-2xl border-2 border-nope bg-nope/15 px-4 py-3 text-sm">
                <p className="font-bold">Còn {issues.length} chỗ cần sửa:</p>
                <ul className="mt-1 list-disc pl-5">
                  {issues.map((i, k) => (
                    <li key={k}>{i.message}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-title`} className={label}>
                  Tiêu đề thẻ (mặt trước)
                </label>
                <input
                  id={`${uid}-title`}
                  data-field="title"
                  name="title"
                  autoComplete="off"
                  value={q.title}
                  onChange={(e) => set('title', e.target.value)}
                  placeholder="AI Có Cướp Việc?…"
                  className={field}
                  aria-invalid={Boolean(errorFor('title'))}
                />
                <FieldError text={errorFor('title')} />
              </div>
              <div>
                <label htmlFor={`${uid}-teaser`} className={label}>
                  Câu gợi tò mò (không bắt buộc)
                </label>
                <input
                  id={`${uid}-teaser`}
                  name="teaser"
                  autoComplete="off"
                  value={q.teaser ?? ''}
                  onChange={(e) => set('teaser', e.target.value)}
                  placeholder="30 người vào, 8 người ở lại?…"
                  className={field}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor={`${uid}-cat`} className={label}>
                  Chủ đề
                </label>
                <select id={`${uid}-cat`} data-field="categoryId" value={q.categoryId} onChange={(e) => set('categoryId', e.target.value)} className={field}>
                  {config.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${uid}-diff`} className={label}>
                  Độ khó
                </label>
                <select id={`${uid}-diff`} data-field="difficultyId" value={q.difficultyId} onChange={(e) => set('difficultyId', e.target.value)} className={field}>
                  {config.difficulties.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label} ({d.points} điểm khi tính theo độ khó)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${uid}-type`} className={label}>
                  Loại câu hỏi
                </label>
                <select id={`${uid}-type`} data-field="type" value={q.type} onChange={(e) => setType(e.target.value as Question['type'])} className={field}>
                  <option value="multiple-choice">Trắc nghiệm</option>
                  <option value="true-false">Đúng / Sai</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor={`${uid}-q`} className={label}>
                Nội dung câu hỏi
              </label>
              <textarea
                id={`${uid}-q`}
                data-field="question"
                name="question"
                rows={3}
                value={q.question}
                onChange={(e) => set('question', e.target.value)}
                placeholder="Nhập câu hỏi đầy đủ hiện ra sau khi quẹt phải…"
                className={`${field} resize-y`}
                aria-invalid={Boolean(errorFor('question'))}
              />
              <FieldError text={errorFor('question')} />
            </div>

            <fieldset data-field="options" tabIndex={-1}>
              <legend className={label}>Phương án — chọn ô tròn ở đáp án đúng</legend>
              <ul className="flex flex-col gap-2">
                {q.options.map((o, i) => {
                  const correct = q.correctOptionIds.includes(o.id);
                  const tf = q.type === 'true-false';
                  return (
                    <li key={o.id} className="flex items-center gap-2">
                      <label
                        className={`flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-xl border-2 border-ink px-3 font-bold ${
                          correct ? 'bg-like text-[#1d1433]' : 'bg-surface'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${uid}-correct`}
                          checked={correct}
                          onChange={() => set('correctOptionIds', [o.id])}
                          className="size-4 accent-[#1d1433]"
                          aria-label={`Đáp án đúng là ${tf ? o.text : optionLabel(i)}`}
                        />
                        {tf ? o.text : optionLabel(i)}
                      </label>
                      {tf ? (
                        <span className="text-sm text-muted">{correct ? 'Đáp án đúng' : ''}</span>
                      ) : (
                        <>
                          <input
                            value={o.text}
                            onChange={(e) => set('options', q.options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)))}
                            placeholder={`Phương án ${optionLabel(i)}…`}
                            aria-label={`Nội dung phương án ${optionLabel(i)}`}
                            autoComplete="off"
                            className={`${field} min-w-0 flex-1`}
                          />
                          <button
                            type="button"
                            onClick={() => removeOption(o.id)}
                            disabled={q.options.length <= 2}
                            aria-label={`Xoá phương án ${optionLabel(i)}`}
                            className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-nope/15 hover:text-nope-ink disabled:opacity-30"
                          >
                            <Icon name="trash" size={18} />
                          </button>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
              {q.type === 'multiple-choice' && q.options.length < 8 ? (
                <button type="button" onClick={addOption} className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 font-semibold text-accent-ink hover:bg-surface-2">
                  <Icon name="plus" size={18} /> Thêm phương án
                </button>
              ) : null}
              <FieldError text={errorFor('options') ?? errorFor('correctOptionIds')} />
            </fieldset>

            <div>
              <label htmlFor={`${uid}-exp`} className={label}>
                Giải thích sau khi trả lời (không bắt buộc)
              </label>
              <textarea
                id={`${uid}-exp`}
                rows={2}
                value={q.explanation ?? ''}
                onChange={(e) => set('explanation', e.target.value)}
                placeholder="Vì sao đáp án này đúng…"
                className={`${field} resize-y`}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-tags`} className={label}>
                  Thẻ phân loại (cách nhau bằng dấu phẩy)
                </label>
                <input
                  id={`${uid}-tags`}
                  autoComplete="off"
                  value={q.tags.join(', ')}
                  onChange={(e) => set('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
                  placeholder="AI, ArtPulse…"
                  className={field}
                />
              </div>
              <div>
                <label htmlFor={`${uid}-id`} className={label}>
                  Mã câu hỏi
                </label>
                <input
                  id={`${uid}-id`}
                  data-field="id"
                  value={q.id}
                  readOnly={!isNew}
                  spellCheck={false}
                  autoComplete="off"
                  onChange={(e) => setQ(renameQuestion(q, e.target.value.trim()))}
                  className={`${field} ${isNew ? '' : 'opacity-60'}`}
                />
                <FieldError text={errorFor('id')} />
              </div>
            </div>

            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" checked={q.enabled} onChange={(e) => set('enabled', e.target.checked)} className="size-5 accent-[#ff7ab6]" />
              Bật câu hỏi (được đưa vào bộ thẻ khi chơi)
            </label>
          </div>

          {/* Live preview of the card front */}
          <aside aria-label="Xem trước mặt thẻ" className="hidden md:block">
            <p className="mb-2 text-sm font-bold">Xem trước</p>
            <div className="sticker relative aspect-[3/4] w-full overflow-hidden rounded-card bg-[#1d1433]">
              {photo ? <img src={photo} alt="" className="absolute inset-0 size-full object-cover" /> : category ? <CategoryArt category={category} /> : null}
              <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-black/90 to-transparent" />
              <span className="pill-glass absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-semibold">{category?.label}</span>
              <div className="absolute inset-x-3 bottom-3">
                <p className="meme-text text-2xl leading-tight break-words">{q.title || 'Tiêu đề thẻ'}</p>
                {q.teaser ? <p className="mt-1 inline-block rounded-lg border-2 border-ink bg-white px-2 py-0.5 text-xs font-semibold text-[#1d1433]">{q.teaser}</p> : null}
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">Ảnh mèo đi theo chủ đề.</p>
          </aside>
        </div>
      </form>
    </dialog>
  );
}

function FieldError({ text }: { text?: string }) {
  return text ? <p className="mt-1 text-sm font-semibold text-nope-ink">{text}</p> : null;
}
