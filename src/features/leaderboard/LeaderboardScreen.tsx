import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScreenHeader } from '../../components/AppShell';
import { CountUp } from '../../components/CountUp';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/Feedback';
import { Icon } from '../../components/Icon';
import { NewGameButton } from '../../components/NewGameButton';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TeamAvatar } from '../../components/TeamAvatar';
import { gapToNext, type Standing } from '../../engine/ranking';
import type { Period } from '../../engine/stats';
import { navigate, routeHref } from '../../hooks/useHashRoute';
import { useLeaderboard } from '../../services/leaderboard';
import { useGame } from '../../stores/game';
import { RankChange, RankRow, Podium, YouBadge } from './RankParts';

const PERIODS: Array<{ value: Period; label: string }> = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'week', label: 'Tuần này' },
  { value: 'all', label: 'Tất cả' },
];

const PAGE = 50;
const timeFmt = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function LeaderboardScreen({ period }: { period: Period }) {
  const feed = useLeaderboard(period);
  const config = useGame((s) => s.config);
  const myTeamId = useGame((s) => s.focusTeamId);
  const reduce = useReducedMotion();
  const [limit, setLimit] = useState(PAGE);

  const standings = feed.standings;
  const top = standings?.slice(0, 3) ?? [];
  const rest = standings?.slice(3) ?? [];
  const mine = standings?.find((s) => s.teamId === myTeamId) ?? null;
  const nobodyScored = standings ? standings.every((s) => s.total === 0) : false;

  // Track whether the team's real row is on screen to decide on the pinned row.
  const myRowEl = useRef<HTMLElement | null>(null);
  const [myVisible, setMyVisible] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);
  const setMyRef = useCallback((node: HTMLElement | null) => {
    observer.current?.disconnect();
    myRowEl.current = node;
    if (!node) return;
    // The bottom margin excludes the area covered by the tab bar.
    observer.current = new IntersectionObserver(
      ([entry]) => setMyVisible(entry.isIntersecting && entry.intersectionRatio >= 0.9),
      { rootMargin: '0px 0px -100px 0px', threshold: [0, 0.9, 1] },
    );
    observer.current.observe(node);
  }, []);
  useEffect(() => () => observer.current?.disconnect(), []);

  const scrollToMine = () => {
    const el = myRowEl.current;
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (el instanceof HTMLElement) el.focus({ preventScroll: true });
  };

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <ScreenHeader
        title="Bảng xếp hạng"
        subtitle={
          <span className="inline-flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-like opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-like" />
            </span>
            {feed.updatedAt ? `Cập nhật lúc ${timeFmt.format(feed.updatedAt)}` : 'Đang tải…'}
          </span>
        }
      />

      <div className="flex flex-col gap-3 px-4 pt-4 md:flex-row md:items-center md:justify-between md:px-8">
        <SegmentedControl
          label="Khoảng thời gian"
          options={PERIODS}
          value={period}
          onChange={(p) => navigate('leaderboard', { period: p }, true)}
          className="self-start"
        />
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Icon name="info" size={14} />
            {config.ranking.tieBreakerLabel}
          </p>
          <NewGameButton variant="ghost" />
        </div>
      </div>

      {feed.status === 'error' && feed.error ? (
        <div className="px-4 pt-3 md:px-8">
          <ErrorBanner message={feed.error} onRetry={feed.retry} />
        </div>
      ) : null}

      <div className="grid gap-6 px-4 pt-6 pb-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {!standings ? (
            <LeaderboardSkeleton />
          ) : standings.length === 0 ? (
            <EmptyState
              title="Chưa có nhóm nào"
              body="Thêm nhóm tham gia trong phần thiết lập để bắt đầu xếp hạng."
            />
          ) : (
            <>
              {nobodyScored ? (
                <EmptyState
                  mood="sleepy"
                  title="Chưa có điểm trong khoảng này"
                  body="Chưa nhóm nào ghi điểm. Vào chơi để mở màn bảng xếp hạng."
                  action={
                    <a href={routeHref('play')} className="border-2 border-ink mt-1 min-h-11 rounded-xl bg-accent px-5 py-2.5 font-semibold text-[#1d1433]">
                      Chơi ngay
                    </a>
                  }
                />
              ) : (
                <Podium key={period} top={top} myTeamId={myTeamId} myRef={setMyRef} />
              )}

              {/* Mobile/tablet list: rank 4+ */}
              <ol className="mt-5 flex flex-col gap-2 lg:hidden" aria-label="Các nhóm còn lại">
                {(nobodyScored ? standings : rest).slice(0, limit).map((s) => (
                  <RankRow
                    key={s.teamId}
                    standing={s}
                    me={s.teamId === myTeamId}
                    flash={feed.changed.has(s.teamId)}
                    ref={s.teamId === myTeamId ? setMyRef : undefined}
                  />
                ))}
              </ol>

              {/* Laptop table: full standings */}
              <RankTable standings={standings.slice(0, limit)} myTeamId={myTeamId} changed={feed.changed} />

              {standings.length > limit ? (
                <button
                  type="button"
                  onClick={() => setLimit((l) => l + PAGE)}
                  className="glass mt-4 min-h-11 w-full rounded-2xl font-semibold"
                >
                  Xem thêm
                </button>
              ) : null}
            </>
          )}
        </div>

        <aside className="hidden lg:block" aria-label="Tóm tắt nhóm vừa chơi">
          <div className="sticky top-6">{standings && mine ? <MyTeamPanel standings={standings} mine={mine} /> : <Skeleton className="h-72" />}</div>
        </aside>
      </div>

      {/* Pinned row above the tab bar while the real row is out of view (mobile/tablet). */}
      <AnimatePresence>
        {mine && !myVisible ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="fixed inset-x-3 bottom-[calc(max(10px,env(safe-area-inset-bottom))+88px)] z-30 lg:hidden short:hidden"
          >
            <div className="sticker flex items-center gap-3 rounded-2xl bg-accent px-3 py-2 text-[#1d1433]">
              <span className="font-display-num w-7 text-center text-2xl font-extrabold">{mine.rank}</span>
              <TeamAvatar team={mine.team} size={38} />
              <div className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-display text-base font-extrabold">{mine.team.name} · Vừa chơi</span>
                <CountUp value={mine.total} className="text-sm font-bold" />
                <span className="text-sm font-semibold"> điểm</span>
              </div>
              <button
                type="button"
                onClick={scrollToMine}
                aria-label="Cuộn đến nhóm vừa chơi"
                className="btn-cta flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-bold"
              >
                <Icon name="locate" size={16} />
                Đến nhóm
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function RankTable({
  standings,
  myTeamId,
  changed,
}: {
  standings: Standing[];
  myTeamId: string;
  changed: ReadonlySet<string>;
}) {
  return (
    <div className="glass mt-6 hidden overflow-hidden rounded-panel lg:block">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Bảng xếp hạng đầy đủ</caption>
        <thead>
          <tr className="border-b border-line text-xs font-semibold tracking-wide text-muted uppercase">
            <th scope="col" className="w-20 px-5 py-3">Hạng</th>
            <th scope="col" className="px-3 py-3">Nhóm</th>
            <th scope="col" className="px-3 py-3 text-right">Điểm</th>
            <th scope="col" className="w-28 px-5 py-3 text-right">Thay đổi</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s) => {
            const me = s.teamId === myTeamId;
            return (
              <motion.tr
                key={s.teamId}
                layout="position"
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                className={`relative border-b border-line/60 transition-colors duration-150 last:border-b-0 hover:bg-surface-2 ${
                  me ? 'bg-accent/12' : ''
                }`}
              >
                <td className="relative px-5 py-3">
                  {changed.has(s.teamId) ? <span aria-hidden="true" className="flash-overlay absolute inset-0 bg-accent/20" /> : null}
                  {me ? <span aria-hidden="true" className="absolute inset-y-1 left-0 w-1 rounded-full bg-accent" /> : null}
                  <span className="num relative text-base font-extrabold">{s.rank}</span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <TeamAvatar team={s.team} size={34} />
                    <span className="font-semibold">{s.team.name}</span>
                    {me ? <YouBadge /> : null}
                  </div>
                </td>
                <td className="px-3 py-3 text-right">
                  <CountUp value={s.total} className="font-extrabold" />
                </td>
                <td className="px-5 py-3 text-right">
                  <RankChange standing={s} />
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
      <p className="border-t border-line px-5 py-2.5 text-xs text-muted">Thay đổi so với trước lượt vừa chơi.</p>
    </div>
  );
}

function MyTeamPanel({ standings, mine }: { standings: Standing[]; mine: Standing }) {
  const gap = gapToNext(standings, mine.teamId);
  return (
    <div className="glass flex flex-col gap-4 rounded-panel p-5">
      <div className="flex items-center gap-3">
        <TeamAvatar team={mine.team} size={48} ring="var(--accent)" />
        <div>
          <p className="font-bold">{mine.team.name}</p>
          <YouBadge />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-xs text-muted">Hạng</p>
          <p className="num text-3xl font-extrabold">{mine.rank}</p>
        </div>
        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="text-xs text-muted">Điểm</p>
          <CountUp value={mine.total} className="text-3xl font-extrabold" />
        </div>
      </div>
      {gap ? (
        <div>
          <p className="text-sm">
            {gap.above ? (
              <>
                Còn <span className="num font-extrabold text-accent-ink">{gap.needed}</span> điểm để lên hạng {gap.above.rank}
              </>
            ) : mine.total === 0 ? (
              'Chưa nhóm nào ghi điểm.'
            ) : (
              `${mine.team.name} đang dẫn đầu!`
            )}
          </p>
          <ProgressBar value={gap.progress} />
        </div>
      ) : null}
      <a
        href={routeHref('team')}
        className="border-2 border-ink flex min-h-11 items-center justify-center rounded-xl bg-accent font-semibold text-[#1d1433] transition-transform duration-150 active:scale-95"
      >
        Xem bảng điểm nhóm
      </a>
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      aria-label="Tiến độ lên hạng kế tiếp"
    >
      <motion.div
        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent to-prio"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: value }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

function LeaderboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải bảng xếp hạng">
      <div className="grid grid-cols-3 items-end gap-3 px-2">
        {['h-36', 'h-44', 'h-32'].map((h, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Skeleton className="size-14 rounded-full" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className={`${h} w-full rounded-b-none`} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    </div>
  );
}
