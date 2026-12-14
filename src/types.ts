export type Difficulty =
  | 'very-easy'
  | 'easy'
  | 'medium'
  | 'intermediate'
  | 'hard'
  | 'extreme';

export type CategoryId =
  | 'number-series'
  | 'letter-series'
  | 'odd-one-out'
  | 'logical-deduction'
  | 'coding-decoding'
  | 'mathematical-reasoning'
  | 'spatial-reasoning'
  | 'pattern-recognition'
  | 'missing-numbers'
  | 'analogies'
  | 'direction-distance'
  | 'blood-relations'
  | 'statement-conclusion'
  | 'ordering-ranking'
  | 'advanced-puzzles';

export type QuizMode = 'practice' | 'quiz' | 'challenge' | 'daily';

export type ThemeChoice = 'light' | 'dark' | 'system';
export type TimerChoice = 'off' | 'relaxed' | 'standard' | 'fast';

export type ToneName = 'mint' | 'sky' | 'amber' | 'coral' | 'violet' | 'rose';

export interface ShapeSpec {
  kind: 'circle' | 'square' | 'triangle' | 'pentagon' | 'hexagon' | 'diamond' | 'star';
  color?: string;
  rotation?: number;
}

export type Diagram =
  | { kind: 'series'; items: string[]; ask?: boolean }
  | { kind: 'grid'; rows: string[][]; caption?: string }
  | { kind: 'shapes'; shapes: ShapeSpec[]; ask?: boolean }
  | { kind: 'pattern'; parts: Array<{ label: string; shapes: ShapeSpec[] }> };

export interface Question {
  id: string;
  difficulty: Difficulty;
  category: CategoryId;
  prompt: string;
  options: string[];
  answerIndex: number;
  /** Short sentence explaining why the answer is right. */
  whyCorrect: string;
  /** Ordered step-by-step reasoning. */
  steps: string[];
  /** Explanation for each wrong option, keyed by option index. */
  optionFeedback: Record<number, string>;
  diagram?: Diagram;
  timeLimit?: number;
}

export interface AnswerRecord {
  questionId: string;
  difficulty: Difficulty;
  category: CategoryId;
  correct: boolean;
  at: number;
}

export interface SessionRecord {
  id: string;
  at: number;
  mode: QuizMode;
  difficulty: Difficulty | 'mixed';
  category: CategoryId | 'all';
  total: number;
  correct: number;
  score: number;
  bestStreak: number;
  timeMs: number;
}

export interface DailyResult {
  completed: boolean;
  correct: number;
  total: number;
  score: number;
  accuracy: number;
  at: number;
}

export interface Settings {
  theme: ThemeChoice;
  sound: boolean;
  animations: boolean;
  reduceMotion: boolean;
  timer: TimerChoice;
}

export interface StatsTotals {
  total: number;
  correct: number;
  score: number;
  bestStreak: number;
  currentStreak: number;
}

export interface Bucket {
  total: number;
  correct: number;
}

export interface PersistedState {
  v: 1;
  stats: StatsTotals & {
    byDifficulty: Record<Difficulty, Bucket>;
    byCategory: Record<CategoryId, Bucket>;
  };
  recent: AnswerRecord[];
  sessions: SessionRecord[];
  daily: Record<string, DailyResult>;
  settings: Settings;
}
