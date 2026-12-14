import type { Question } from '../types';
import { getPool } from '../data/index';
import { Rng } from './random';

export function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateKey(key: string): string {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function msUntilNextDay(now = new Date()): number {
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  return Math.max(0, tomorrow.getTime() - now.getTime());
}

/**
 * The daily challenge is deterministic for a calendar day: the same date
 * always produces the same five questions, with mixed difficulty and
 * different categories where possible.
 */
export function getDailyQuestions(dateKey: string, count = 5): Question[] {
  const pool = [...getPool('medium'), ...getPool('intermediate'), ...getPool('hard')];
  const rng = new Rng(`daily-challenge:${dateKey}`);
  const shuffled = rng.shuffle(pool);
  const chosen: Question[] = [];
  const categories = new Set<string>();
  for (const question of shuffled) {
    if (chosen.length >= count) break;
    if (categories.has(question.category)) continue;
    chosen.push(question);
    categories.add(question.category);
  }
  if (chosen.length < count) {
    for (const question of shuffled) {
      if (chosen.length >= count) break;
      if (!chosen.includes(question)) chosen.push(question);
    }
  }
  return chosen.slice(0, count);
}

export const DAILY_LENGTH = 5;
