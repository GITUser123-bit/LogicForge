import type {
  AnswerRecord,
  CategoryId,
  DailyResult,
  Difficulty,
  PersistedState,
  SessionRecord,
  Settings,
} from '../types';
import { CATEGORIES, DIFFICULTIES } from '../data/constants';

export const STORAGE_KEY = 'logicforge.db.v1';
export const UPDATE_EVENT = 'logicforge:updated';

export function createInitialState(): PersistedState {
  const byDifficulty = Object.fromEntries(
    DIFFICULTIES.map((d) => [d.id, { total: 0, correct: 0 }]),
  ) as Record<Difficulty, { total: number; correct: number }>;
  const byCategory = Object.fromEntries(
    CATEGORIES.map((c) => [c.id, { total: 0, correct: 0 }]),
  ) as Record<CategoryId, { total: number; correct: number }>;

  return {
    v: 1,
    stats: {
      total: 0,
      correct: 0,
      score: 0,
      bestStreak: 0,
      currentStreak: 0,
      byDifficulty,
      byCategory,
    },
    recent: [],
    sessions: [],
    daily: {},
    settings: {
      theme: 'system',
      sound: true,
      animations: true,
      reduceMotion: false,
      timer: 'off',
    },
  };
}

function mergeState(parsed: Partial<PersistedState>): PersistedState {
  const base = createInitialState();
  const stats = parsed.stats ?? base.stats;
  return {
    ...base,
    ...parsed,
    v: 1,
    stats: {
      ...base.stats,
      ...stats,
      byDifficulty: {
        ...base.stats.byDifficulty,
        ...(stats.byDifficulty ?? {}),
      },
      byCategory: {
        ...base.stats.byCategory,
        ...(stats.byCategory ?? {}),
      },
    },
    recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, 80) : [],
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 40) : [],
    daily: parsed.daily ?? {},
    settings: { ...base.settings, ...(parsed.settings ?? {}) },
  };
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return mergeState(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(UPDATE_EVENT));
  } catch {
    // Storage can be full or blocked. The app keeps working in memory for this page.
  }
}

export function updateSettings(patch: Partial<Settings>): PersistedState {
  const state = loadState();
  state.settings = { ...state.settings, ...patch };
  saveState(state);
  return state;
}

export interface AnswerInput {
  questionId: string;
  difficulty: Difficulty;
  category: CategoryId;
  correct: boolean;
}

export function recordAnswer(input: AnswerInput): PersistedState {
  const state = loadState();
  const { stats } = state;
  stats.total += 1;
  if (input.correct) {
    stats.correct += 1;
    stats.currentStreak += 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
  } else {
    stats.currentStreak = 0;
  }
  stats.byDifficulty[input.difficulty] ??= { total: 0, correct: 0 };
  stats.byDifficulty[input.difficulty].total += 1;
  if (input.correct) stats.byDifficulty[input.difficulty].correct += 1;
  stats.byCategory[input.category] ??= { total: 0, correct: 0 };
  stats.byCategory[input.category].total += 1;
  if (input.correct) stats.byCategory[input.category].correct += 1;

  const record: AnswerRecord = {
    questionId: input.questionId,
    difficulty: input.difficulty,
    category: input.category,
    correct: input.correct,
    at: Date.now(),
  };
  state.recent = [record, ...state.recent].slice(0, 80);
  saveState(state);
  return state;
}

export function addScore(points: number): void {
  if (points <= 0) return;
  const state = loadState();
  state.stats.score += points;
  saveState(state);
}

export function recordSession(session: SessionRecord): PersistedState {
  const state = loadState();
  state.sessions = [session, ...state.sessions.filter((s) => s.id !== session.id)].slice(0, 40);
  saveState(state);
  return state;
}

export function recordDaily(dateKey: string, result: DailyResult): PersistedState {
  const state = loadState();
  state.daily[dateKey] = result;
  saveState(state);
  return state;
}

export function resetProgress(): PersistedState {
  const state = loadState();
  const fresh = createInitialState();
  state.stats = fresh.stats;
  state.recent = [];
  state.sessions = [];
  state.daily = {};
  saveState(state);
  return state;
}

export function clearAllData(): PersistedState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore blocked storage.
  }
  const fresh = createInitialState();
  window.dispatchEvent(new Event(UPDATE_EVENT));
  return fresh;
}
