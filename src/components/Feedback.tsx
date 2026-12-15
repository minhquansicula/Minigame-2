import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { sound } from '../audio';
import { useUi } from '../stores/ui';
import { Icon } from './Icon';
import { Mascot, type MascotMood } from './Mascot';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton rounded-2xl ${className}`} />;
}

export function EmptyState({
  title,
  body,
  action,
  mood = 'sleepy',
}: {
  title: string;
  body: string;
  action?: ReactNode;
  mood?: MascotMood;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <Mascot mood={mood} size={88} />
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="max-w-xs text-sm text-muted text-pretty">{body}</p>
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-3 rounded-2xl border border-nope/40 bg-nope/10 px-4 py-3 text-sm"
    >
      <Icon name="wifiOff" className="shrink-0 text-nope" />
      <p className="min-w-0 flex-1">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="border-2 border-ink min-h-11 shrink-0 rounded-xl bg-nope px-4 font-semibold text-[#1d1433] transition-transform duration-150 active:scale-95"
      >
        Thử lại
      </button>
    </div>
  );
}

const CONFETTI_COLORS = ['#FFC83D', '#2ED47A', '#3B9DFF', '#FF4B6E', '#8257FF'];

function Confetti() {
  const pieces = Array.from({ length: 26 }, (_, i) => i);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center">
      {pieces.map((i) => {
        const angle = (i / pieces.length) * Math.PI - Math.PI;
        const dist = 120 + ((i * 37) % 90);
        return (
          <motion.span
            key={i}
            className="absolute top-16 h-2.5 w-1.5 rounded-sm"
            style={{ background: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: [0, Math.sin(angle) * dist * 0.6, 240],
              opacity: [1, 1, 0],
              rotate: 360 + i * 20,
            }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}

export function Toasts() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismissToast);
  const reduce = useReducedMotion();
  const showConfetti = !reduce && toasts.some((t) => t.confetti);
  // Rank toasts have their own fanfare; plain notices get a small pop.
  const latest = toasts[toasts.length - 1];
  useEffect(() => {
    if (latest?.tone === 'info') sound('toast');
  }, [latest?.id, latest?.tone]);
  return (
    <>
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-[70] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.button
              key={t.id}
              type="button"
              layout
              onClick={() => dismiss(t.id)}
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              className="glass pointer-events-auto flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-lift"
            >
              <Icon
                name={t.tone === 'up' ? 'up' : t.tone === 'down' ? 'down' : 'info'}
                size={18}
                className={t.tone === 'up' ? 'text-like' : t.tone === 'down' ? 'text-nope' : 'text-prio'}
              />
              {t.message}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      {showConfetti ? <Confetti key={toasts.find((t) => t.confetti)?.id} /> : null}
    </>
  );
}
