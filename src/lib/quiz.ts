import type { CategoryId, Difficulty, Question, QuizMode, TimerChoice } from '../types';
import { DIFFICULTIES } from '../data/constants';
import { getPool } from '../data/index';
import { Rng } from './random';

export interface QuizConfig {
  mode: QuizMode;
  difficulty: Difficulty;
  category: CategoryId | 'all';
  length: number;
  timer: TimerChoice;
}

export interface SessionAnswer {
  questionId: string;
  selectedIndex: number | null;
  correct: boolean;
  timedOut: boolean;
  timeMs: number;
}

const CHALLENGE_STAGE_SIZE = 4;

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildChallenge(config: QuizConfig): Question[] {
  const startIndex = DIFFICULTIES.findIndex((d) => d.id === config.difficulty);
  const questions: Question[] = [];
  const used = new Set<string>();

  for (let index = 0; index < config.length; index += 1) {
    const stage = Math.floor(index / CHALLENGE_STAGE_SIZE);
    const target = DIFFICULTIES[Math.min(startIndex + stage, DIFFICULTIES.length - 1)];
    let candidates = getPool(target.id, config.category).filter((q) => !used.has(q.id));
    if (candidates.length === 0) {
      candidates = getPool(target.id, 'all').filter((q) => !used.has(q.id));
    }
    if (candidates.length === 0) break;
    const next = shuffle(candidates)[0];
    used.add(next.id);
    questions.push(next);
  }
  return questions;
}

export function selectQuizQuestions(config: QuizConfig): Question[] {
  if (config.mode === 'challenge') {
    return buildChallenge(config);
  }
  const pool = getPool(config.difficulty, config.category);
  const rng = new Rng(`session:${config.mode}:${config.difficulty}:${config.category}:${Date.now()}`);
  return rng.shuffle(pool).slice(0, Math.min(config.length, pool.length));
}

export function difficultyAtStage(
  startDifficulty: Difficulty,
  index: number,
): Difficulty {
  const startIndex = DIFFICULTIES.findIndex((d) => d.id === startDifficulty);
  const stage = Math.floor(index / CHALLENGE_STAGE_SIZE);
  return DIFFICULTIES[Math.min(startIndex + stage, DIFFICULTIES.length - 1)].id;
}
