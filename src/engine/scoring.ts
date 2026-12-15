import type { GameConfig, Id, Question, ScoreLine } from '../types';

export interface AnswerResult {
  correct: boolean;
  lines: ScoreLine[];
  total: number;
}

export function isAnswerCorrect(question: Question, selectedIds: readonly Id[]): boolean {
  const expected = new Set(question.correctOptionIds);
  const chosen = new Set(selectedIds);
  if (expected.size !== chosen.size) return false;
  for (const id of chosen) if (!expected.has(id)) return false;
  return true;
}

export function basePoints(question: Question, config: GameConfig): number {
  if (!config.scoring.useDifficultyPoints) return config.scoring.correctPoints;
  const difficulty = config.difficulties.find((d) => d.id === question.difficultyId);
  return difficulty?.points ?? config.scoring.correctPoints;
}

/** Pure scoring for a submitted answer. Never mutates state; the caller records the result once. */
export function scoreAnswer(
  question: Question,
  selectedIds: readonly Id[],
  config: GameConfig,
  priority: boolean,
): AnswerResult {
  const correct = isAnswerCorrect(question, selectedIds);
  const lines: ScoreLine[] = [];
  if (correct) {
    const base = basePoints(question, config);
    lines.push({ label: 'Trả lời đúng', points: base });
    if (priority && config.priority.enabled && config.priority.multiplier > 1) {
      lines.push({
        label: `${config.labels.priority} ×${config.priority.multiplier}`,
        points: Math.round(base * (config.priority.multiplier - 1)),
      });
    }
  } else if (config.scoring.incorrectPenalty !== 0) {
    lines.push({ label: 'Trả lời sai', points: -Math.abs(config.scoring.incorrectPenalty) });
  }
  const total = lines.reduce((sum, l) => sum + l.points, 0);
  return { correct, lines, total };
}

export function skipPoints(config: GameConfig): number {
  return -Math.abs(config.scoring.skipPenalty);
}

/** Potential reward shown on the preview card. */
export function potentialReward(question: Question, config: GameConfig): number {
  return basePoints(question, config);
}
