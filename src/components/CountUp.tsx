import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

const fmt = new Intl.NumberFormat('vi-VN');

interface CountUpProps {
  value: number;
  /** Start from this value on first mount (e.g. 0 for podium reveals). Defaults to `value`. */
  from?: number;
  duration?: number;
  delay?: number;
  className?: string;
  format?: (n: number) => string;
}

/**
 * Counts to `value` by writing textContent directly, so the animation never re-renders React.
 * Respects prefers-reduced-motion by showing the number immediately.
 */
export function CountUp({ value, from, duration = 0.65, delay = 0, className, format = (n) => fmt.format(n) }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from ?? value);
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduce) {
      shown.current = value;
      node.textContent = format(value);
      return;
    }
    const controls = animate(shown.current, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        shown.current = v;
        node.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
    // `format` is expected to be stable in practice; excluded to avoid restarting the tween.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, delay, reduce]);

  return (
    <span ref={ref} className={`num ${className ?? ''}`}>
      {format(Math.round(shown.current))}
    </span>
  );
}
