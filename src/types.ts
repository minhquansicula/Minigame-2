export type Id = string;

export type ArtMotif =
  | 'robot'
  | 'stopwatch'
  | 'vault'
  | 'scale'
  | 'alarm'
  | 'gear'
  | 'brain'
  | 'cap'
  | 'studio'
  | 'people';

export interface Category {
  id: Id;
  label: string;
  /** Two-stop gradient used for the card artwork. */
  gradient: [string, string];
  art: ArtMotif;
  /** Cat photo id (see src/data/cats.ts). Falls back to procedural art. */
  image?: string;
}

export interface Difficulty {
  id: Id;
  label: string;
  /** Points awarded when difficulty-based scoring is enabled. */
  points: number;
  order: number;
}

export interface AnswerOption {
  id: Id;
  text: string;
}

export type QuestionType = 'multiple-choice' | 'true-false';

export interface Question {
  id: Id;
  title: string;
  teaser?: string;
  categoryId: Id;
  difficultyId: Id;
  type: QuestionType;
  question: string;
  options: AnswerOption[];
  correctOptionIds: Id[];
  explanation?: string;
  tags: string[];
  enabled: boolean;
  /** Sample content created for demonstration, not the final academic bank. */
  isSample?: boolean;
}

export interface Team {
  id: Id;
  name: string;
  /** Short monogram shown inside the team avatar. */
  short: string;
  color: string;
  /** Cat photo id used as the team avatar. */
  avatar?: string;
  order: number;
  active: boolean;
}

export interface Member {
  id: Id;
  teamId: Id;
  name: string;
}

export type ScoreAction =
  | 'correct'
  | 'incorrect'
  | 'skip'
  | 'undo-skip'
  | 'manual';

export interface ScoreEvent {
  id: Id;
  teamId: Id;
  memberId: Id;
  action: ScoreAction;
  points: number;
  at: number;
  turnId: Id;
  questionId?: Id;
  priority?: boolean;
  /** Generated demo history rather than real classroom play. */
  demo?: boolean;
}

export interface ScoreLine {
  label: string;
  points: number;
}

export interface GameConfig {
  id: Id;
  presetName: string;
  title: string;
  tagline: string;
  course: string;
  chapter: string;
  organizer: string;
  startingScore: number;
  turn: {
    durationMs: number;
    introCountdownSteps: number;
    introStepMs: number;
    feedbackMs: number;
    warningAtMs: number;
    criticalAtMs: number;
  };
  scoring: {
    useDifficultyPoints: boolean;
    correctPoints: number;
    incorrectPenalty: number;
    skipPenalty: number;
  };
  priority: { enabled: boolean; maxPerTurn: number; multiplier: number };
  undo: { enabled: boolean; maxPerTurn: number };
  swipe: {
    /** Fraction of the card width that commits a horizontal swipe. */
    distanceRatio: number;
    /** Fraction of the card height that commits an upward swipe. */
    upDistanceRatio: number;
    velocityPxPerMs: number;
    rotateFactor: number;
    maxRotateDeg: number;
    flyOutMs: number;
  };
  deck: { seed: number; shuffleOptions: boolean; stackSize: number };
  ranking: { tieBreakerLabel: string; rankChangeWindowMs: number };
  leaderboard: { pollMs: number; simulateOtherTeams: boolean; seedDemoHistory: boolean };
  /** Cat photo id per mascot mood. */
  mascot: Record<'happy' | 'excited' | 'confused' | 'sleepy' | 'panic', string>;
  labels: {
    skip: string;
    accept: string;
    acceptStamp: string;
    priority: string;
    undo: string;
    correct: string[];
    incorrect: string[];
  };
  categories: Category[];
  difficulties: Difficulty[];
  teams: Team[];
  members: Member[];
  /** Host mode: one operator plays every team's turn on this device. */
  host: {
    /** Shown in history when no representative was picked. */
    teamMemberLabel: string;
  };
}
