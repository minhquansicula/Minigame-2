import { useEffect, useRef } from 'react';
import { remainingMs } from '../../engine/timer';
import { useGame } from '../../stores/game';

type TimerTone = 'normal' | 'warning' | 'critical';

/**
 * Runs `onFrame` on every animation frame with the remaining time.
 * Values flow into refs/DOM directly, so the timer never re-renders React per frame.
 */
function useClockFrame(onFrame: (remaining: number, total: number, tone: TimerTone) => void) {
  const clock = useGame((s) => s.turn.clock);
  const turnCfg = useGame((s) => s.config.turn);
  const cb = useRef(onFrame);
  cb.current = onFrame;

  useEffect(() => {
    let raf = 0;
    const toneOf = (ms: number): TimerTone =>
      ms <= turnCfg.criticalAtMs ? 'critical' : ms <= turnCfg.warningAtMs ? 'warning' : 'normal';
    const frame = () => {
      const r = remainingMs(clock, Date.now());
      cb.current(r, turnCfg.durationMs, toneOf(r));
      if (clock.deadline !== null && clock.remainingAtPause === null && r > 0) raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [clock, turnCfg]);
}

const TONE_CLASS: Record<TimerTone, string> = {
  normal: 'text-[#00E5FF]',
  warning: 'text-undo',
  critical: 'text-nope',
};

function applyTone(el: HTMLElement | SVGElement | null, tone: TimerTone) {
  if (!el || el.dataset.tone === tone) return;
  el.dataset.tone = tone;
  el.classList.remove(...Object.values(TONE_CLASS));
  el.classList.add(TONE_CLASS[tone]);
}

/** Thin progress bar across the top of the play area (transform-only). */
export function TimerBar() {
  const bar = useRef<HTMLDivElement>(null);
  useClockFrame((r, total, tone) => {
    const el = bar.current;
    if (!el) return;
    el.style.transform = `scaleX(${total > 0 ? r / total : 0})`;
    applyTone(el, tone);
  });
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
      <div ref={bar} className="h-full w-full origin-left rounded-full bg-current" style={{ transform: 'scaleX(1)' }} />
    </div>
  );
}

/** Large number in seconds with a status colour. Announces only whole-second changes to assistive tech. */
export function TimerText({ className = '' }: { className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const last = useRef(-1);
  useClockFrame((r, _t, tone) => {
    const node = el.current;
    if (!node) return;
    const s = Math.ceil(r / 1000);
    if (s !== last.current) {
      last.current = s;
      node.textContent = String(s);
      node.setAttribute('aria-label', `Còn ${s} giây`);
    }
    applyTone(node, tone);
  });
  return <span ref={el} role="timer" className={`num font-extrabold ${className}`} />;
}

/** Circular ring for laptop/projector layouts. */
export function TimerRing({ size = 168 }: { size?: number }) {
  const ring = useRef<SVGCircleElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const r = 70;
  const c = 2 * Math.PI * r;
  useClockFrame((rem, total, tone) => {
    if (ring.current) ring.current.style.strokeDashoffset = String(c * (1 - (total > 0 ? rem / total : 0)));
    applyTone(wrap.current, tone);
  });
  return (
    <div ref={wrap} className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
        <circle
          ref={ring}
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
        />
      </svg>
      <div className="relative flex flex-col items-center text-fg">
        <TimerText className="text-5xl leading-none" />
        <span className="mt-1 text-xs font-semibold tracking-widest text-muted uppercase">giây</span>
      </div>
    </div>
  );
}
