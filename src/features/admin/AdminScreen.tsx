import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ScreenHeader } from '../../components/AppShell';
import { EmptyState } from '../../components/Feedback';
import { Icon } from '../../components/Icon';
import { catSrc } from '../../data/cats';
import { blankQuestion, nextQuestionId, parseQuestionImport, validateQuestion, type ImportResult } from '../../engine/questions';
import { useGame } from '../../stores/game';
import { useUi } from '../../stores/ui';
import type { Question } from '../../types';
import { QuestionEditor } from './QuestionEditor';

const control = 'min-h-11 rounded-xl border-2 border-ink bg-surface px-3 text-sm font-semibold text-fg';
const toolBtn = 'glass inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-bold transition-transform duration-150 active:scale-95';

function fold(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

function download(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AdminScreen() {
  const config = useGame((s) => s.config);
  const questions = useGame((s) => s.questions);
  const usedIds = useGame((s) => s.usedQuestionIds);
  const locked = useGame((s) => s.turn.phase !== 'intro' && s.turn.phase !== 'summary');
  const push = useUi((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [diff, setDiff] = useState('');
  const [status, setStatus] = useState<'' | 'on' | 'off' | 'invalid'>('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<{ q: Question; isNew: boolean } | null>(null);
  const [importing, setImporting] = useState<ImportResult | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const q = useDeferredValue(search);

  const catById = useMemo(() => new Map(config.categories.map((c) => [c.id, c])), [config.categories]);
  const diffById = useMemo(() => new Map(config.difficulties.map((d) => [d.id, d])), [config.difficulties]);
  const invalid = useMemo(() => new Set(questions.filter((x) => validateQuestion(x, config).length).map((x) => x.id)), [questions, config]);
  const used = useMemo(() => new Set(usedIds), [usedIds]);

  const rows = useMemo(() => {
    const needle = fold(q.trim());
    return questions.filter((x) => {
      if (cat && x.categoryId !== cat) return false;
      if (diff && x.difficultyId !== diff) return false;
      if (status === 'on' && !x.enabled) return false;
      if (status === 'off' && x.enabled) return false;
      if (status === 'invalid' && !invalid.has(x.id)) return false;
      if (!needle) return true;
      return fold(`${x.id} ${x.title} ${x.teaser ?? ''} ${x.question} ${x.tags.join(' ')}`).includes(needle);
    });
  }, [questions, q, cat, diff, status, invalid]);

  const enabledCount = questions.filter((x) => x.enabled).length;
  const allVisibleSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const takenIds = useMemo(() => new Set(questions.map((x) => x.id)), [questions]);

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const toggleAll = () => setSelected(allVisibleSelected ? new Set() : new Set(rows.map((r) => r.id)));

  const guard = (ok: boolean) => {
    if (!ok) push({ tone: 'info', message: 'Đang có lượt chơi. Kết thúc lượt rồi mới sửa câu hỏi.' });
    return ok;
  };

  const save = (next: Question) => {
    if (guard(useGame.getState().upsertQuestion(next))) {
      push({ tone: 'up', message: editing?.isNew ? 'Đã thêm câu hỏi' : 'Đã lưu câu hỏi' });
      setEditing(null);
    }
  };

  const duplicate = (x: Question) => {
    const id = nextQuestionId(questions);
    const copy: Question = {
      ...x,
      id,
      title: `${x.title} (bản sao)`,
      isSample: undefined,
      options: x.options.map((o, i) => ({ id: x.type === 'true-false' ? o.id.replace(x.id, id) : `${id}-o${i + 1}`, text: o.text })),
      correctOptionIds: x.correctOptionIds.map((cid) => {
        const i = x.options.findIndex((o) => o.id === cid);
        return x.type === 'true-false' ? cid.replace(x.id, id) : `${id}-o${i + 1}`;
      }),
    };
    setEditing({ q: copy, isNew: true });
  };

  const remove = (ids: string[]) => {
    if (!ids.length) return;
    const msg = ids.length === 1 ? 'Xoá câu hỏi này? Không thể hoàn tác.' : `Xoá ${ids.length} câu hỏi đã chọn? Không thể hoàn tác.`;
    if (!window.confirm(msg)) return;
    if (guard(useGame.getState().deleteQuestions(ids))) {
      setSelected(new Set());
      push({ tone: 'info', message: `Đã xoá ${ids.length} câu hỏi` });
    }
  };

  const bulkEnable = (enabled: boolean) => {
    if (guard(useGame.getState().setQuestionsEnabled([...selected], enabled))) setSelected(new Set());
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(parseQuestionImport(await file.text(), config, questions));
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] pb-8">
      <ScreenHeader
        title="Ngân hàng câu hỏi"
        subtitle={
          <>
            <span className="num font-bold text-fg">{questions.length}</span> câu · <span className="num font-bold text-fg">{enabledCount}</span> đang bật ·{' '}
            <span className="num font-bold text-fg">{used.size}</span> đã dùng trong ván này
          </>
        }
      />

      {locked ? (
        <p role="status" className="mx-4 mt-4 rounded-2xl border-2 border-ink bg-undo/30 px-4 py-3 text-sm font-semibold md:mx-8">
          Đang có lượt chơi nên chỉ xem được. Kết thúc lượt để thêm, sửa hoặc xoá câu hỏi.
        </p>
      ) : null}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 px-4 pt-4 md:px-8">
        <button
          type="button"
          disabled={locked}
          onClick={() => setEditing({ q: blankQuestion(nextQuestionId(questions), config), isNew: true })}
          className="btn-cta inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-bold disabled:opacity-50"
        >
          <Icon name="plus" size={18} strokeWidth={2.6} /> Thêm câu hỏi
        </button>
        <button type="button" disabled={locked} onClick={() => fileInput.current?.click()} className={`${toolBtn} disabled:opacity-50`}>
          <Icon name="upload" size={18} /> Nhập JSON
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={onFile} className="hidden" />
        <button type="button" onClick={() => download('quet60-questions.json', { version: 1, questions })} className={toolBtn}>
          <Icon name="download" size={18} /> Xuất JSON
        </button>
        <button
          type="button"
          onClick={() =>
            download('questions-template.json', {
              version: 1,
              categories: config.categories.map((c) => ({ id: c.id, label: c.label })),
              difficulties: config.difficulties.map((d) => ({ id: d.id, label: d.label })),
              questions: questions.slice(0, 2),
            })
          }
          className={toolBtn}
        >
          <Icon name="list" size={18} /> Tải file mẫu
        </button>
        <button
          type="button"
          disabled={locked}
          onClick={() => {
            if (window.confirm('Thay toàn bộ ngân hàng bằng 16 câu mẫu ban đầu? Các câu bạn đã thêm sẽ mất.')) {
              guard(useGame.getState().resetQuestionBank());
            }
          }}
          className="ml-auto min-h-11 rounded-xl px-3 text-sm font-semibold text-muted hover:underline disabled:opacity-50"
        >
          Khôi phục câu mẫu
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-2 px-4 pt-3 sm:grid-cols-2 md:px-8 lg:grid-cols-[minmax(0,1fr)_200px_160px_170px]">
        <label className="relative">
          <span className="sr-only">Tìm câu hỏi</span>
          <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, nội dung, thẻ, mã…"
            autoComplete="off"
            className={`${control} w-full pl-10 font-normal`}
          />
        </label>
        <select aria-label="Lọc theo chủ đề" value={cat} onChange={(e) => setCat(e.target.value)} className={control}>
          <option value="">Tất cả chủ đề</option>
          {config.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select aria-label="Lọc theo độ khó" value={diff} onChange={(e) => setDiff(e.target.value)} className={control}>
          <option value="">Mọi độ khó</option>
          {config.difficulties.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
        <select aria-label="Lọc theo trạng thái" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={control}>
          <option value="">Mọi trạng thái</option>
          <option value="on">Đang bật</option>
          <option value="off">Đang tắt</option>
          <option value="invalid">Có lỗi ({invalid.size})</option>
        </select>
      </div>

      {/* Bulk actions */}
      <div className="flex min-h-14 flex-wrap items-center gap-2 px-4 pt-3 md:px-8">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold">
          <input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} className="size-5 accent-[#ff7ab6]" />
          Chọn tất cả ({rows.length})
        </label>
        {selected.size ? (
          <>
            <span className="text-sm text-muted">Đã chọn {selected.size}:</span>
            <button type="button" disabled={locked} onClick={() => bulkEnable(true)} className={`${toolBtn} disabled:opacity-50`}>
              Bật
            </button>
            <button type="button" disabled={locked} onClick={() => bulkEnable(false)} className={`${toolBtn} disabled:opacity-50`}>
              Tắt
            </button>
            <button type="button" disabled={locked} onClick={() => remove([...selected])} className={`${toolBtn} text-nope-ink disabled:opacity-50`}>
              <Icon name="trash" size={18} /> Xoá
            </button>
          </>
        ) : null}
      </div>

      {/* List */}
      <div className="px-4 md:px-8">
        {rows.length === 0 ? (
          <div className="glass rounded-panel">
            <EmptyState
              mood="confused"
              title={questions.length ? 'Không có câu nào khớp' : 'Ngân hàng đang trống'}
              body={questions.length ? 'Thử đổi từ khoá hoặc bỏ bớt bộ lọc.' : 'Thêm câu hỏi mới hoặc nhập file JSON để bắt đầu.'}
            />
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {rows.map((x) => {
              const c = catById.get(x.categoryId);
              const d = diffById.get(x.difficultyId);
              const bad = invalid.has(x.id);
              const photo = catSrc(c?.image);
              return (
                <li
                  key={x.id}
                  className={`glass flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl p-2.5 pr-3 sm:flex-nowrap [content-visibility:auto] [contain-intrinsic-size:auto_84px] ${x.enabled ? '' : 'opacity-60'}`}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(x.id)}
                    onChange={() => toggle(x.id)}
                    aria-label={`Chọn câu ${x.title || x.id}`}
                    className="ml-1 size-5 shrink-0 accent-[#ff7ab6]"
                  />
                  <span aria-hidden="true" className="hidden size-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink sm:block" style={{ background: c?.gradient[1] }}>
                    {photo ? <img src={photo} alt="" width={56} height={56} loading="lazy" className="size-full object-cover" /> : null}
                  </span>
                  <button type="button" disabled={locked} onClick={() => setEditing({ q: x, isNew: false })} className="min-w-0 flex-1 disabled:cursor-default basis-[calc(100%-48px)] rounded-xl py-1 text-left sm:basis-auto">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-display text-lg font-extrabold">{x.title || '(chưa có tiêu đề)'}</span>
                      {bad ? <span className="rounded-full border-2 border-ink bg-nope px-2 text-[11px] font-bold text-[#1d1433]">Có lỗi</span> : null}
                      {used.has(x.id) ? <span className="rounded-full border-2 border-ink bg-sky px-2 text-[11px] font-bold text-[#1d1433]">Đã dùng</span> : null}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-muted">{x.question}</span>
                    <span className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-full bg-surface-2 px-2 py-0.5">{c?.label ?? x.categoryId}</span>
                      <span className="rounded-full bg-surface-2 px-2 py-0.5">{d?.label ?? x.difficultyId}</span>
                      <span className="rounded-full bg-surface-2 px-2 py-0.5">{x.type === 'true-false' ? 'Đúng/Sai' : `${x.options.length} phương án`}</span>
                      <span className="num rounded-full bg-surface-2 px-2 py-0.5 text-muted">{x.id}</span>
                    </span>
                  </button>
                  <div className="flex w-full shrink-0 items-center justify-end gap-1 border-t-2 border-line pt-1 sm:w-auto sm:border-0 sm:pt-0">
                    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold">
                      <span className="sr-only">Bật câu {x.title}</span>
                      <input
                        type="checkbox"
                        role="switch"
                        checked={x.enabled}
                        disabled={locked}
                        onChange={(e) => guard(useGame.getState().setQuestionsEnabled([x.id], e.target.checked))}
                        className="size-5 accent-[#2ed47a]"
                      />
                      <span className="hidden md:inline">{x.enabled ? 'Bật' : 'Tắt'}</span>
                    </label>
                    <IconBtn icon="edit" label="Sửa" disabled={locked} onClick={() => setEditing({ q: x, isNew: false })} />
                    <IconBtn icon="copy" label="Nhân bản" disabled={locked} onClick={() => duplicate(x)} />
                    <IconBtn icon="trash" label="Xoá" disabled={locked} danger onClick={() => remove([x.id])} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <QuestionEditor
        initial={editing?.q ?? null}
        isNew={editing?.isNew ?? false}
        config={config}
        takenIds={takenIds}
        onSave={save}
        onClose={() => setEditing(null)}
      />
      <ImportDialog
        result={importing}
        onClose={() => setImporting(null)}
        onCommit={(qs, mode) => {
          if (guard(useGame.getState().importQuestions(qs, mode))) {
            push({ tone: 'up', message: `Đã nhập ${qs.length} câu hỏi` });
            setImporting(null);
          }
        }}
      />
    </div>
  );
}

function IconBtn({
  icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: 'edit' | 'copy' | 'trash';
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid size-11 place-items-center rounded-xl transition-colors duration-150 disabled:opacity-30 ${
        danger ? 'text-muted hover:bg-nope/15 hover:text-nope-ink' : 'text-muted hover:bg-surface-2 hover:text-fg'
      }`}
    >
      <Icon name={icon} size={20} />
    </button>
  );
}

function ImportDialog({
  result,
  onClose,
  onCommit,
}: {
  result: ImportResult | null;
  onClose: () => void;
  onCommit: (qs: Question[], mode: 'merge' | 'replace') => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const open = Boolean(result);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setMode('merge');
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open]);
  const rows = result?.rows ?? [];
  const valid = rows.filter((r) => r.issues.length === 0);
  const invalid = rows.filter((r) => r.issues.length > 0);
  const overwrite = valid.filter((r) => r.duplicateOf === 'bank').length;

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[88dvh] w-[min(94vw,640px)] overflow-hidden rounded-panel border-[2.5px] border-ink bg-bg p-0 text-fg shadow-lift backdrop:bg-black/50"
    >
      <div className="flex max-h-[88dvh] flex-col">
        <div className="border-b-[2.5px] border-ink bg-surface px-5 py-3">
          <h2 className="text-2xl font-extrabold">Nhập câu hỏi</h2>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 text-sm">
          {result?.fatal ? (
            <p role="alert" className="rounded-2xl border-2 border-nope bg-nope/15 px-4 py-3 font-semibold">
              {result.fatal}
            </p>
          ) : (
            <>
              <ul className="grid grid-cols-3 gap-2 text-center">
                <li className="rounded-2xl border-2 border-ink bg-mint p-3 text-[#1d1433]">
                  <p className="font-display-num text-3xl font-extrabold">{valid.length}</p>
                  hợp lệ
                </li>
                <li className="rounded-2xl border-2 border-ink bg-sky p-3 text-[#1d1433]">
                  <p className="font-display-num text-3xl font-extrabold">{overwrite}</p>
                  sẽ ghi đè
                </li>
                <li className="rounded-2xl border-2 border-ink bg-nope p-3 text-[#1d1433]">
                  <p className="font-display-num text-3xl font-extrabold">{invalid.length}</p>
                  có lỗi
                </li>
              </ul>
              {invalid.length ? (
                <div className="mt-4">
                  <p className="font-bold">Các câu có lỗi sẽ không được nhập. Sửa trong file rồi nhập lại:</p>
                  <ul className="mt-2 flex flex-col gap-2">
                    {invalid.map((r) => (
                      <li key={r.index} className="rounded-xl bg-surface-2 px-3 py-2">
                        <p className="font-semibold">
                          Dòng {r.index + 1}
                          {r.question.id ? ` · ${r.question.id}` : ''}
                          {r.question.title ? ` · ${r.question.title}` : ''}
                        </p>
                        <ul className="mt-1 list-disc pl-5 text-muted">
                          {r.issues.map((i, k) => (
                            <li key={k}>{i.message}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <fieldset className="mt-4">
                <legend className="mb-2 font-bold">Cách nhập</legend>
                {(
                  [
                    ['merge', 'Gộp vào ngân hàng hiện tại', 'Câu trùng mã sẽ được cập nhật, các câu khác giữ nguyên.'],
                    ['replace', 'Thay toàn bộ ngân hàng', 'Xoá hết câu hiện có, chỉ giữ các câu hợp lệ trong file.'],
                  ] as const
                ).map(([value, title, hint]) => (
                  <label key={value} className="mb-2 flex cursor-pointer items-start gap-3 rounded-xl border-2 border-ink bg-surface p-3">
                    <input type="radio" name="import-mode" checked={mode === value} onChange={() => setMode(value)} className="mt-1 size-4 accent-[#ff7ab6]" />
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="text-muted">{hint}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            </>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t-[2.5px] border-ink bg-surface px-5 py-3">
          <button type="button" onClick={onClose} className="min-h-11 rounded-xl px-4 font-semibold hover:bg-surface-2">
            Huỷ
          </button>
          <button
            type="button"
            disabled={!valid.length}
            onClick={() => {
              if (mode === 'replace' && !window.confirm('Thay toàn bộ ngân hàng câu hỏi bằng nội dung file?')) return;
              onCommit(
                valid.map((r) => r.question),
                mode,
              );
            }}
            className="btn-cta min-h-11 rounded-xl px-5 font-bold disabled:opacity-50"
          >
            Nhập {valid.length} câu
          </button>
        </div>
      </div>
    </dialog>
  );
}
