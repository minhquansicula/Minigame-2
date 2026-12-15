import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ScreenHeader } from '../../components/AppShell';
import { CountUp } from '../../components/CountUp';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/Feedback';
import { Icon, type IconName } from '../../components/Icon';
import { SegmentedControl } from '../../components/SegmentedControl';
import { CatAvatar, TeamAvatar } from '../../components/TeamAvatar';
import { catFor } from '../../data/cats';
import { gapToNext } from '../../engine/ranking';
import {
  dailySeries,
  groupByDay,
  memberContributions,
  pointsSince,
  startOfDay,
  streakDays,
  turnsCompleted,
  DAY_MS,
} from '../../engine/stats';
import { routeHref } from '../../hooks/useHashRoute';
import { useLeaderboard } from '../../services/leaderboard';
import { teamMemberId, useGame } from '../../stores/game';
import type { ScoreEvent } from '../../types';
import { ProgressBar } from '../leaderboard/LeaderboardScreen';
import { ScoreChart } from './ScoreChart';

const timeFmt = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' });
const dateFmt = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });

const ACTION_LABEL: Record<ScoreEvent['action'], string> = {
  correct: 'Trả lời đúng',
  incorrect: 'Trả lời sai',
  skip: 'Bỏ qua thẻ',
  'undo-skip': 'Hoàn tác bỏ qua',
  manual: 'Điều chỉnh điểm',
};

function dayLabel(day: number, now: number) {
  const today = startOfDay(now);
  if (day === today) return 'Hôm nay';
  if (day === today - DAY_MS) return 'Hôm qua';
  return dateFmt.format(day);
}

export function MyTeamScreen() {
  const config = useGame((s) => s.config);
  const events = useGame((s) => s.events);
  const feed = useLeaderboard('all');
  const [range, setRange] = useState<'7' | '30'>('7');
  const [historyLimit, setHistoryLimit] = useState(30);

  const focusTeamId = useGame((s) => s.focusTeamId);
  const team = config.teams.find((t) => t.id === focusTeamId) ?? config.teams[0];
  const teamId = team.id;
  // Re-evaluate "today" whenever new score data arrives.
  const now = useMemo(() => Date.now(), [events]);

  // Points the host entered without naming a representative count for a "whole team" row.
  const members = useMemo(
    () => [...config.members, { id: teamMemberId(teamId), teamId, name: config.host.teamMemberLabel }],
    [config.members, config.host.teamMemberLabel, teamId],
  );
  const teamEvents = useMemo(() => events.filter((e) => e.teamId === teamId), [events, teamId]);
  const contributions = useMemo(
    () => memberContributions(teamEvents, members, teamId).filter((c) => c.member.id !== teamMemberId(teamId) || c.points !== 0),
    [teamEvents, members, teamId],
  );
  const series = useMemo(() => dailySeries(teamEvents, teamId, Number(range), now), [teamEvents, teamId, range, now]);
  // Skips with no points are noise in the history; keep anything that moved the score.
  const history = useMemo(() => teamEvents.filter((e) => e.points !== 0 || e.action === 'incorrect'), [teamEvents]);
  const groups = useMemo(() => groupByDay(history.slice(-historyLimit)), [history, historyLimit]);
  const memberName = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members]);

  const standings = feed.standings;
  const mine = standings?.find((s) => s.teamId === teamId) ?? null;
  const gap = standings ? gapToNext(standings, teamId) : null;
  const top = contributions[0];

  const quick: Array<{ icon: IconName; label: string; value: number; suffix?: string; tone: string }> = [
    { icon: 'bolt', label: 'Hôm nay', value: pointsSince(teamEvents, teamId, startOfDay(now)), tone: 'text-gold' },
    { icon: 'flame', label: 'Chuỗi ngày', value: streakDays(teamEvents, teamId, now), suffix: ' ngày', tone: 'text-nope' },
    { icon: 'target', label: 'Lượt đã chơi', value: turnsCompleted(teamEvents, teamId), tone: 'text-prio' },
  ];

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <ScreenHeader title="Điểm nhóm" subtitle={`${team.name} · ${config.course}`} />

      {/* Host can inspect any team. */}
      <div className="px-4 pt-4 md:px-8" role="radiogroup" aria-label="Chọn nhóm để xem">
        <div className="-mx-1 flex gap-2 overflow-x-auto overscroll-x-contain px-1 pt-1 pb-2">
          {config.teams
            .filter((t) => t.active)
            .map((t) => {
              const active = t.id === teamId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => useGame.getState().focusTeam(t.id)}
                  className={`flex min-h-12 shrink-0 items-center gap-2 rounded-full border-[2.5px] border-ink py-1 pr-4 pl-1 font-display font-bold transition-colors duration-150 ${
                    active ? 'bg-cta text-[#1d1433] shadow-soft' : 'bg-surface hover:bg-surface-2'
                  }`}
                >
                  <TeamAvatar team={t} size={36} badge={false} />
                  {t.name}
                </button>
              );
            })}
        </div>
      </div>

      {feed.status === 'error' && feed.error ? (
        <div className="px-4 pt-3 md:px-8">
          <ErrorBanner message={feed.error} onRetry={feed.retry} />
        </div>
      ) : null}

      <div className="grid gap-4 px-4 pt-5 pb-8 md:px-8 lg:grid-cols-2 lg:gap-6">
        {/* Left: overview + quick stats + chart */}
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-label="Tổng quan" className="glass relative overflow-hidden rounded-panel p-5">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-16 size-48 rounded-full blur-3xl"
              style={{ background: `color-mix(in oklab, ${team.color} 40%, transparent)` }}
            />
            {!mine ? (
              <div aria-busy="true" aria-label="Đang tải" className="space-y-3">
                <Skeleton className="h-10 w-40" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-3 w-full" />
              </div>
            ) : (
              <div className="relative">
                <div className="flex items-center gap-3">
                  <TeamAvatar team={team} size={52} ring="var(--accent)" />
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-extrabold">{team.name}</h2>
                    <p className="text-xs text-muted">{contributions.length} thành viên</p>
                  </div>
                </div>
                <div className="mt-5 flex items-end gap-6">
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase">Hạng</p>
                    <p className="num text-6xl leading-none font-extrabold">
                      <span className="text-3xl text-muted">#</span>
                      {mine.rank}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted uppercase">Tổng điểm</p>
                    <CountUp value={mine.total} from={0} className="text-4xl leading-none font-extrabold" />
                  </div>
                </div>
                {gap ? (
                  <div className="mt-5">
                    <p className="text-sm">
                      {gap.above ? (
                        <>
                          Còn <span className="num font-extrabold text-accent-ink">{gap.needed}</span> điểm để lên hạng{' '}
                          {gap.above.rank} <span className="text-muted">(vượt {gap.above.team.name})</span>
                        </>
                      ) : gap.below ? (
                        <>
                          Đang dẫn đầu, hơn hạng 2 <span className="num font-extrabold text-like">{mine.total - gap.below.total}</span> điểm
                        </>
                      ) : mine.total === 0 ? (
                        'Nhóm chưa ghi điểm.'
                      ) : (
                        `${team.name} đang dẫn đầu!`
                      )}
                    </p>
                    <ProgressBar value={gap.progress} />
                  </div>
                ) : null}
                <a
                  href={routeHref('play')}
                  className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-2xl btn-cta font-bold text-[#1d1433] transition-transform duration-150 active:scale-95"
                >
                  <Icon name="cards" size={18} /> Chơi tiếp
                </a>
              </div>
            )}
          </section>

          <dl className="grid grid-cols-3 gap-3">
            {quick.map((q, i) => (
              <div key={q.label} className="glass rounded-2xl p-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                  <Icon name={q.icon} size={14} className={q.tone} />
                  {q.label}
                </dt>
                <dd className="mt-1 text-xl font-extrabold">
                  <CountUp value={q.value} from={0} delay={i * 0.06} format={(n) => `${n}${q.suffix ?? ''}`} />
                </dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="chart-title" className="glass rounded-panel p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="chart-title" className="font-bold">
                Điểm theo ngày
              </h2>
              <SegmentedControl
                label="Khoảng thời gian biểu đồ"
                options={[
                  { value: '7', label: '7 ngày' },
                  { value: '30', label: '30 ngày' },
                ]}
                value={range}
                onChange={setRange}
              />
            </div>
            <ScoreChart key={range} series={series} color={team.color} />
          </section>
        </div>

        {/* Right: members + history */}
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="members-title" className="glass rounded-panel p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="members-title" className="font-bold">
                Đóng góp thành viên
              </h2>
              {top && top.points > 0 ? (
                <span className="text-xs text-muted">
                  Nhiều nhất: <span className="font-semibold text-fg">{top.member.name}</span>
                </span>
              ) : null}
            </div>
            {contributions.length === 0 ? (
              <EmptyState title="Chưa có thành viên" body="Nhóm chưa có danh sách thành viên. Điểm vẫn được tính cho cả nhóm." />
            ) : (
              <ol className="flex flex-col gap-2.5">
                {contributions.map((c, i) => {
                  const whole = c.member.id === teamMemberId(teamId);
                  return (
                    <li key={c.member.id} className="rounded-2xl border-2 border-transparent bg-surface-2 px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="num w-5 text-center text-sm font-bold text-muted">{i + 1}</span>
                        {whole ? (
                          <TeamAvatar team={team} size={38} badge={false} />
                        ) : (
                          <CatAvatar cat={catFor(c.member.id)} size={38} color={team.color} label={c.member.name} />
                        )}
                        <span className="min-w-0 flex-1 truncate font-semibold">{c.member.name}</span>
                        <CountUp value={c.points} className="font-extrabold" />
                      </div>
                      <div className="mt-2 flex items-center gap-2 pl-[66px]">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full border-2 border-ink bg-surface">
                          <motion.div
                            className="h-full w-full origin-left"
                            style={{ background: team.color }}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: c.share }}
                            transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>
                        <span className="num w-10 text-right text-xs text-muted">{Math.round(c.share * 100)}%</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section aria-labelledby="history-title" className="glass rounded-panel p-5">
            <h2 id="history-title" className="mb-3 font-bold">
              Lịch sử điểm
            </h2>
            {groups.length === 0 ? (
              <EmptyState
                title="Chưa có lịch sử"
                body="Khi nhóm trả lời câu hỏi, từng lượt cộng hoặc trừ điểm sẽ hiện ở đây."
                action={
                  <a href={routeHref('play')} className="border-2 border-ink min-h-11 rounded-xl bg-accent px-5 py-2.5 font-semibold text-[#1d1433]">
                    Chơi ngay
                  </a>
                }
              />
            ) : (
              <div className="max-h-[480px] overflow-y-auto overscroll-contain pr-1">
                {groups.map((g) => (
                  <div key={g.day} className="mb-3">
                    <h3 className="sticky top-0 z-10 bg-[color-mix(in_oklab,var(--bg-2)_85%,transparent)] py-1.5 text-xs font-bold tracking-wide text-muted uppercase backdrop-blur">
                      {dayLabel(g.day, now)}
                    </h3>
                    <ul className="flex flex-col">
                      {g.items.map((e) => (
                        <li
                          key={e.id}
                          className="flex items-center gap-3 border-b border-line/60 py-2.5 text-sm last:border-b-0"
                        >
                          <time className="num w-11 shrink-0 text-xs text-muted" dateTime={new Date(e.at).toISOString()}>
                            {timeFmt.format(e.at)}
                          </time>
                          <span className="min-w-0 flex-1 truncate">
                            <span className="font-semibold">{memberName.get(e.memberId) ?? 'Thành viên'}</span>
                            <span className="text-muted"> · {ACTION_LABEL[e.action]}{e.priority ? ' (ưu tiên)' : ''}</span>
                          </span>
                          <span
                            className={`num shrink-0 font-bold ${e.points > 0 ? 'text-like' : e.points < 0 ? 'text-nope' : 'text-muted'}`}
                          >
                            {e.points > 0 ? `+${e.points}` : e.points}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {history.length > historyLimit ? (
                  <button
                    type="button"
                    onClick={() => setHistoryLimit((l) => l + 30)}
                    className="min-h-11 w-full rounded-xl bg-surface-2 text-sm font-semibold"
                  >
                    Xem thêm
                  </button>
                ) : null}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
