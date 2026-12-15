import { useEffect, useRef, useState } from 'react';
import { useGame } from '../stores/game';
import { useUi } from '../stores/ui';
import { Icon } from './Icon';

/**
 * "Chơi game mới": clears every team's score, the score history and used questions after an
 * explicit confirmation. The question bank is kept. Disabled while a turn is running.
 */
export function NewGameButton({ variant = 'solid', className = '' }: { variant?: 'solid' | 'ghost'; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const locked = useGame((s) => s.turn.phase !== 'intro' && s.turn.phase !== 'summary');
  const eventCount = useGame((s) => s.events.length);
  const teamsWithScore = useGame((s) => new Set(s.events.map((e) => e.teamId)).size);
  const questionCount = useGame((s) => s.questions.length);
  const push = useUi((s) => s.pushToast);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const confirm = () => {
    const ok = useGame.getState().resetScores();
    setOpen(false);
    push({ tone: 'info', message: ok ? 'Đã bắt đầu game mới. Điểm các nhóm về 0.' : 'Đang có lượt chơi. Kết thúc lượt rồi mới bắt đầu game mới.' });
    if (ok && !window.location.hash.startsWith('#/play')) window.location.hash = '#/play';
  };

  return (
    <>
      <button
        type="button"
        disabled={locked}
        onClick={() => setOpen(true)}
        title={locked ? 'Kết thúc lượt đang chơi trước' : 'Xoá điểm để chơi game mới'}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-transform duration-150 active:scale-95 disabled:opacity-50 ${
          variant === 'solid' ? 'border-[2.5px] border-ink bg-nope text-[#1d1433] shadow-soft' : 'glass'
        } ${className}`}
      >
        <Icon name="refresh" size={18} strokeWidth={2.4} />
        Chơi game mới
      </button>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          setOpen(false);
        }}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        aria-labelledby="new-game-title"
        className="m-auto w-[min(92vw,460px)] overflow-hidden rounded-panel border-[2.5px] border-ink bg-surface p-0 text-fg shadow-lift backdrop:bg-black/50"
      >
        <div className="p-6">
          <h2 id="new-game-title" className="text-2xl font-extrabold">
            Chơi game mới?
          </h2>
          <p className="mt-2 text-sm text-muted">Thao tác này không hoàn tác được.</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <Icon name="trash" size={18} className="mt-0.5 shrink-0 text-nope-ink" />
              <span>
                Xoá điểm và lịch sử của <b className="num">{teamsWithScore}</b> nhóm đã chơi (<span className="num">{eventCount}</span> lượt ghi điểm).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="trash" size={18} className="mt-0.5 shrink-0 text-nope-ink" />
              <span>Đưa các câu hỏi đã dùng trở lại bộ thẻ.</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="check" size={18} className="mt-0.5 shrink-0 text-like" />
              <span>
                Giữ nguyên ngân hàng <b className="num">{questionCount}</b> câu hỏi, danh sách nhóm và cài đặt âm thanh.
              </span>
            </li>
          </ul>
        </div>
        <div className="flex justify-end gap-2 border-t-[2.5px] border-ink bg-surface-2 px-6 py-3">
          <button type="button" onClick={() => setOpen(false)} autoFocus className="min-h-11 rounded-xl px-4 font-semibold hover:bg-surface">
            Huỷ
          </button>
          <button
            type="button"
            onClick={confirm}
            className="min-h-11 rounded-xl border-[2.5px] border-ink bg-nope px-5 font-bold text-[#1d1433] shadow-soft"
          >
            Xoá điểm & chơi mới
          </button>
        </div>
      </dialog>
    </>
  );
}
