import { beforeEach, describe, expect, it } from 'vitest';
import { currentQuestion, teamMemberId, useGame } from './game';

const initial = useGame.getState();

beforeEach(() => {
  useGame.setState({ ...initial, events: [], usedQuestionIds: [], turnSeq: 0 }, true);
});

function startTurn(now = 0, teamId = 'team-4') {
  expect(useGame.getState().selectTeam(teamId)).toBe(true);
  const g = useGame.getState();
  expect(g.startCountdown()).toBe(true);
  useGame.getState().beginTurn(now);
}

describe('host mode', () => {
  it('cannot start a turn before a team is picked', () => {
    expect(useGame.getState().startCountdown()).toBe(false);
  });

  it('records points for the picked team and representative', () => {
    useGame.getState().selectTeam('team-7');
    useGame.getState().setRepresentative('m-7-1');
    useGame.getState().startCountdown();
    useGame.getState().beginTurn(0);
    useGame.getState().accept(false, 10);
    const q = currentQuestion(useGame.getState())!;
    useGame.getState().answer(q.correctOptionIds, 20);
    const ev = useGame.getState().events.at(-1)!;
    expect(ev.teamId).toBe('team-7');
    expect(ev.memberId).toBe('m-7-1');
    expect(useGame.getState().focusTeamId).toBe('team-7');
  });

  it('falls back to a whole-team entry without a representative', () => {
    startTurn(0, 'team-2');
    useGame.getState().skip(10);
    expect(useGame.getState().events.at(-1)?.memberId).toBe(teamMemberId('team-2'));
  });

  it('clears the team after a turn so the host picks the next one', () => {
    startTurn(0);
    useGame.getState().tick(60_000);
    useGame.getState().newTurn();
    expect(useGame.getState().turn.teamId).toBeNull();
  });

  it('blocks question bank edits while a turn is running', () => {
    startTurn(0);
    expect(useGame.getState().deleteQuestions(['q-001'])).toBe(false);
    useGame.getState().tick(60_000);
    expect(useGame.getState().deleteQuestions(['q-001'])).toBe(true);
    expect(useGame.getState().questions.some((q) => q.id === 'q-001')).toBe(false);
  });

  it('merges imports by id', () => {
    const q = { ...useGame.getState().questions[0], title: 'Đã sửa' };
    useGame.getState().importQuestions([q], 'merge');
    const qs = useGame.getState().questions;
    expect(qs.find((x) => x.id === q.id)?.title).toBe('Đã sửa');
    expect(qs).toHaveLength(initial.questions.length);
  });

  it('rejects representatives from another team', () => {
    useGame.getState().selectTeam('team-1');
    useGame.getState().setRepresentative('m-9-0');
    expect(useGame.getState().turn.memberId).toBeNull();
  });
});

describe('turn flow', () => {
  it('keeps one shared deadline across cards', () => {
    startTurn(0);
    const deadline = useGame.getState().turn.clock.deadline;
    useGame.getState().skip(1_000);
    useGame.getState().accept(false, 2_000);
    expect(useGame.getState().turn.clock.deadline).toBe(deadline);
  });

  it('scores a correct answer exactly once', () => {
    startTurn(0);
    useGame.getState().accept(false, 100);
    const q = currentQuestion(useGame.getState())!;
    const first = useGame.getState().answer(q.correctOptionIds, 200);
    const second = useGame.getState().answer(q.correctOptionIds, 210);
    expect(first?.total).toBe(10);
    expect(second).toBeNull();
    expect(useGame.getState().events.filter((e) => e.action === 'correct')).toHaveLength(1);
    expect(useGame.getState().turn.stats.points).toBe(10);
  });

  it('rejects answers and swipes after the deadline', () => {
    startTurn(0);
    useGame.getState().accept(false, 100);
    const q = currentQuestion(useGame.getState())!;
    expect(useGame.getState().answer(q.correctOptionIds, 60_000)).toBeNull();
    expect(useGame.getState().turn.phase).toBe('summary');
    expect(useGame.getState().skip(60_001)).toBe(false);
  });

  it('accepts an answer submitted just before the deadline', () => {
    startTurn(0);
    useGame.getState().accept(false, 100);
    const q = currentQuestion(useGame.getState())!;
    expect(useGame.getState().answer(q.correctOptionIds, 59_999)?.correct).toBe(true);
  });

  it('allows undo only for the card skipped last, within the limit', () => {
    startTurn(0);
    const firstId = currentQuestion(useGame.getState())!.id;
    useGame.getState().skip(10);
    expect(useGame.getState().undoSkip(20)).toBe(true);
    expect(currentQuestion(useGame.getState())!.id).toBe(firstId);
    expect(useGame.getState().undoSkip(30)).toBe(false);
  });

  it('limits priority accepts per turn', () => {
    startTurn(0);
    const max = useGame.getState().config.priority.maxPerTurn;
    for (let i = 0; i < max; i++) {
      expect(useGame.getState().accept(true, i * 10)).toBe(true);
      const q = currentQuestion(useGame.getState())!;
      useGame.getState().answer(q.correctOptionIds, i * 10 + 1);
      useGame.getState().advance(i * 10 + 2);
    }
    expect(useGame.getState().accept(true, 1_000)).toBe(false);
  });

  it('pauses and resumes the clock', () => {
    startTurn(0);
    useGame.getState().pause(10_000);
    useGame.getState().tick(120_000);
    expect(useGame.getState().turn.phase).toBe('paused');
    useGame.getState().resume(120_000);
    expect(useGame.getState().turn.clock.deadline).toBe(170_000);
  });

  it('recovers an active turn after refresh as a paused checkpoint', () => {
    startTurn(0);
    useGame.getState().recover(5_000);
    expect(useGame.getState().turn.phase).toBe('paused');
    expect(useGame.getState().turn.clock.remainingAtPause).toBe(55_000);
  });
});
