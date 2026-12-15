import { motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { CountUp } from '../../components/CountUp';
import { Icon } from '../../components/Icon';
import { TeamAvatar } from '../../components/TeamAvatar';
import { rankTrend, type Standing } from '../../engine/ranking';

export const MEDAL: Record<number, string> = { 1: 'var(--gold)', 2: 'var(--silver)', 3: 'var(--bronze)' };

export function RankChange({ standing, compact }: { standing: Standing; compact?: boolean }) {
  const { trend, delta } = rankTrend(standing);
  const text =
    trend === 'up' ? `Tăng ${delta} hạng` : trend === 'down' ? `Giảm ${delta} hạng` : 'Giữ nguyên hạng';
  return (
    <span
      className={`num inline-flex items-center gap-0.5 text-xs font-bold ${
        trend === 'up' ? 'text-like' : trend === 'down' ? 'text-nope' : 'text-muted'
      }`}
      title={text}
    >
      <Icon name={trend === 'up' ? 'up' : trend === 'down' ? 'down' : 'minus'} size={14} strokeWidth={2.4} />
      <span aria-hidden="true">{trend === 'same' ? (compact ? '' : '0') : delta}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

export function YouBadge() {
  return (
    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
      Nhóm bạn
    </span>
  );
}

const SPRING = { type: 'spring', stiffness: 420, damping: 36 } as const;

/** Mobile list row. `layout` animates rank swaps with FLIP (transform only). */
export function RankRow({
  standing,
  me,
  flash,
  ref,
}: {
  standing: Standing;
  me: boolean;
  flash: boolean;
  ref?: Ref<HTMLLIElement>;
}) {
  return (
    <motion.li
      ref={ref}
      layout="position"
      transition={SPRING}
      tabIndex={me ? -1 : undefined}
      className={`relative flex min-h-16 items-center gap-3 overflow-hidden rounded-2xl px-3 py-2.5 ${
        me ? 'glass ring-2 ring-accent shadow-[0_0_24px_color-mix(in_oklab,var(--accent)_35%,transparent)]' : 'glass'
      }`}
    >
      {flash ? <span aria-hidden="true" className="flash-overlay absolute inset-0 bg-accent/25" /> : null}
      <span className="num w-7 text-center text-base font-extrabold text-muted">{standing.rank}</span>
      <TeamAvatar team={standing.team} size={40} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-bold">{standing.team.name}</span>
          {me ? <YouBadge /> : null}
        </div>
        <span className="text-xs text-muted">{standing.memberCount} thành viên</span>
      </div>
      <div className="flex flex-col items-end">
        <CountUp value={standing.total} className="text-lg font-extrabold" />
        <RankChange standing={standing} compact />
      </div>
    </motion.li>
  );
}

export function Podium({
  top,
  myTeamId,
  myRef,
}: {
  top: Standing[];
  myTeamId: string;
  myRef: Ref<HTMLDivElement>;
}) {
  const reduce = useReducedMotion();
  // Visual order: 2nd, 1st, 3rd. Works for 1 or 2 teams as well.
  const slots = [top[1], top[0], top[2]];
  const heights = ['h-24', 'h-32', 'h-20'];
  const revealOrder = [1, 2, 0]; // 3rd → 2nd → 1st
  return (
    <ol className="grid grid-cols-3 items-end gap-2 px-2 sm:gap-4" aria-label="Top 3">
      {slots.map((s, i) => {
        if (!s) return <li key={`empty-${i}`} aria-hidden="true" />;
        const me = s.teamId === myTeamId;
        const color = MEDAL[s.rank] ?? 'var(--muted)';
        const delay = reduce ? 0 : revealOrder[i] * 0.08;
        return (
          <li key={s.teamId} className={`flex flex-col items-center ${i === 1 ? 'order-none' : ''}`}>
            <motion.div
              ref={me ? myRef : undefined}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: delay + 0.15, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="mb-2 flex w-full flex-col items-center gap-1.5 text-center"
            >
              <div className="relative">
                {s.rank === 1 ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 16"
                    className="absolute -top-5 left-1/2 w-8 -translate-x-1/2"
                    style={{ color }}
                  >
                    <path d="M2 14 4 3l5 5 3-7 3 7 5-5 2 11Z" fill="currentColor" />
                  </svg>
                ) : null}
                <TeamAvatar team={s.team} size={i === 1 ? 64 : 52} ring={me ? 'var(--accent)' : color} />
              </div>
              <span className="w-full truncate text-sm font-bold">{s.team.name}</span>
              {me ? <YouBadge /> : null}
              <CountUp value={s.total} from={0} duration={0.8} delay={delay + 0.2} className="text-lg font-extrabold" />
            </motion.div>
            <motion.div
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
              style={{
                transformOrigin: 'bottom',
                background: `linear-gradient(180deg, color-mix(in oklab, ${color} 55%, transparent), color-mix(in oklab, ${color} 12%, transparent))`,
              }}
              className={`${heights[i]} grid w-full place-items-start justify-center rounded-t-2xl border-x border-t border-white/15 pt-2`}
            >
              <span className="num text-2xl font-extrabold" style={{ color }}>
                {s.rank}
                <span className="sr-only"> hạng</span>
              </span>
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}
