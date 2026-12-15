import type { Id, Member, ScoreEvent } from '../types';

export const DAY_MS = 24 * 60 * 60 * 1000;

export type Period = 'today' | 'week' | 'all';

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Monday-based week start, local time. */
export function startOfWeek(ts: number): number {
  const d = new Date(startOfDay(ts));
  const weekday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - weekday);
  return d.getTime();
}

export function periodStart(period: Period, now: number): number | undefined {
  if (period === 'today') return startOfDay(now);
  if (period === 'week') return startOfWeek(now);
  return undefined;
}

export interface DayPoint {
  day: number;
  points: number;
}

export function dailySeries(events: readonly ScoreEvent[], teamId: Id, days: number, now: number): DayPoint[] {
  const today = startOfDay(now);
  const series: DayPoint[] = [];
  const index = new Map<number, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    index.set(d.getTime(), series.length);
    series.push({ day: d.getTime(), points: 0 });
  }
  for (const e of events) {
    if (e.teamId !== teamId) continue;
    const slot = index.get(startOfDay(e.at));
    if (slot !== undefined) series[slot].points += e.points;
  }
  return series;
}

/** Consecutive days with activity, ending today (or yesterday if nothing has happened yet today). */
export function streakDays(events: readonly ScoreEvent[], teamId: Id, now: number): number {
  const days = new Set<number>();
  for (const e of events) if (e.teamId === teamId) days.add(startOfDay(e.at));
  const cursor = new Date(startOfDay(now));
  if (!days.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(cursor.getTime())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function pointsSince(events: readonly ScoreEvent[], teamId: Id, from: number): number {
  let sum = 0;
  for (const e of events) if (e.teamId === teamId && e.at >= from) sum += e.points;
  return sum;
}

export function turnsCompleted(events: readonly ScoreEvent[], teamId: Id): number {
  const turns = new Set<Id>();
  for (const e of events) if (e.teamId === teamId) turns.add(e.turnId);
  return turns.size;
}

export interface Contribution {
  member: Member;
  points: number;
  share: number;
}

export function memberContributions(
  events: readonly ScoreEvent[],
  members: readonly Member[],
  teamId: Id,
): Contribution[] {
  const teamMembers = members.filter((m) => m.teamId === teamId);
  const points = new Map<Id, number>(teamMembers.map((m) => [m.id, 0]));
  for (const e of events) {
    if (e.teamId !== teamId || !points.has(e.memberId)) continue;
    points.set(e.memberId, (points.get(e.memberId) ?? 0) + e.points);
  }
  const positiveTotal = [...points.values()].reduce((s, p) => s + Math.max(0, p), 0);
  return teamMembers
    .map((member) => {
      const p = points.get(member.id) ?? 0;
      return { member, points: p, share: positiveTotal > 0 ? Math.max(0, p) / positiveTotal : 0 };
    })
    .sort((a, b) => b.points - a.points || a.member.name.localeCompare(b.member.name, 'vi'));
}

export interface DayGroup {
  day: number;
  items: ScoreEvent[];
}

export function groupByDay(events: readonly ScoreEvent[]): DayGroup[] {
  const groups = new Map<number, ScoreEvent[]>();
  const sorted = events.slice().sort((a, b) => b.at - a.at);
  for (const e of sorted) {
    const day = startOfDay(e.at);
    const list = groups.get(day);
    if (list) list.push(e);
    else groups.set(day, [e]);
  }
  return [...groups.entries()].map(([day, items]) => ({ day, items }));
}
