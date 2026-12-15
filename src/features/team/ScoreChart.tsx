import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import type { DayPoint } from '../../engine/stats';

const W = 320;
const H = 140;
const PAD = { l: 8, r: 8, t: 16, b: 22 };
const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'short' });
const dayMonth = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' });
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Lightweight SVG line+area chart. Draw-in animation runs on first mount and on range change. */
export function ScoreChart({ series, color = 'var(--accent)' }: { series: DayPoint[]; color?: string }) {
  const reduce = useReducedMotion();
  const gid = useId().replace(/:/g, '');
  const max = Math.max(10, ...series.map((d) => d.points));
  const n = series.length;
  const xAt = (i: number) => r1(PAD.l + (i * (W - PAD.l - PAD.r)) / Math.max(1, n - 1));
  const yAt = (v: number) => r1(PAD.t + (1 - Math.max(0, v) / max) * (H - PAD.t - PAD.b));
  const line = series.map((d, i) => `${i ? 'L' : 'M'}${xAt(i)} ${yAt(d.points)}`).join(' ');
  const area = `${line} L${xAt(n - 1)} ${H - PAD.b} L${xAt(0)} ${H - PAD.b} Z`;
  const labelEvery = n <= 7 ? 1 : 5;
  const total = series.reduce((s, d) => s + d.points, 0);
  const best = series.reduce((a, b) => (b.points > a.points ? b : a), series[0]);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto max-h-[200px] w-full overflow-visible" role="img" aria-label={`Biểu đồ điểm ${n} ngày, tổng ${total} điểm`}>
        <defs>
          <linearGradient id={`${gid}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.35" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={PAD.l} x2={W - PAD.r} y1={yAt(max * f)} y2={yAt(max * f)} stroke="var(--line)" strokeDasharray="3 4" />
        ))}
        <motion.path
          d={area}
          fill={`url(#${gid}-fill)`}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
        {n <= 7
          ? series.map((d, i) => <circle key={d.day} cx={xAt(i)} cy={yAt(d.points)} r="3.5" fill="var(--bg-1)" stroke={color} strokeWidth="2" />)
          : null}
        {series.map((d, i) =>
          i % labelEvery === 0 || i === n - 1 ? (
            <text key={d.day} x={xAt(i)} y={H - 4} textAnchor="middle" fontSize="10" fill="var(--muted)">
              {n <= 7 ? weekday.format(d.day) : dayMonth.format(d.day)}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption className="mt-2 flex justify-between text-xs text-muted">
        <span>
          Tổng: <span className="num font-semibold text-fg">{total}</span> điểm
        </span>
        {best && best.points > 0 ? (
          <span>
            Cao nhất: <span className="num font-semibold text-fg">{best.points}</span> ({dayMonth.format(best.day)})
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
