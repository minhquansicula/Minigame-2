export type TurnPhase =
  | 'intro'
  | 'countdown'
  | 'preview'
  | 'question'
  | 'feedback'
  | 'paused'
  | 'summary';

const TRANSITIONS: Record<TurnPhase, readonly TurnPhase[]> = {
  intro: ['countdown'],
  countdown: ['preview', 'intro'],
  preview: ['preview', 'question', 'paused', 'summary'],
  question: ['feedback', 'paused', 'summary'],
  feedback: ['preview', 'paused', 'summary'],
  paused: ['preview', 'question', 'feedback', 'summary'],
  summary: ['intro'],
};

export function canTransition(from: TurnPhase, to: TurnPhase): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Phases in which the shared countdown is running. */
export function isActivePhase(phase: TurnPhase): boolean {
  return phase === 'preview' || phase === 'question' || phase === 'feedback';
}
