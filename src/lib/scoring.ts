import type { Question, QuizMode, SessionRecord } from '../types';
import { DIFFICULTY_MAP } from '../data/constants';
import type { SessionAnswer } from './quiz';

export function pointsFor(question: Question): number {
  return DIFFICULTY_MAP[question.difficulty].points;
}

/**
 * Score for one answer. Challenge mode doubles the base points and adds a
 * streak bonus, capped so long streaks cannot dominate the score.
 */
export function answerScore(question: Question, mode: QuizMode, streak: number): number {
  const base = pointsFor(question);
  if (mode !== 'challenge') return base;
  return base * 2 + Math.min(Math.max(streak, 1), 5) * 5;
}

export interface QuizResults {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  score: number;
  bestStreak: number;
  timeMs: number;
}

export function computeResults(
  questions: Question[],
  answers: SessionAnswer[],
  mode: QuizMode,
  timeMs: number,
): QuizResults {
  let correct = 0;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  questions.forEach((question, index) => {
    const answer = answers[index];
    if (!answer) return;
    if (answer.correct) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      score += answerScore(question, mode, streak);
    } else {
      streak = 0;
    }
  });
  const total = answers.filter((a) => a.selectedIndex !== null || a.timedOut).length;
  const unanswered = answers.filter((a) => a.timedOut).length;
  return {
    total,
    correct,
    incorrect: total - correct,
    unanswered,
    accuracy: total === 0 ? 0 : Math.round((correct / total) * 100),
    score,
    bestStreak,
    timeMs,
  };
}

export function performanceSummary(accuracy: number): { title: string; detail: string } {
  if (accuracy >= 90)
    return {
      title: 'Outstanding reasoning',
      detail: 'You solved almost everything. Try a harder difficulty or a longer quiz to keep growing.',
    };
  if (accuracy >= 75)
    return {
      title: 'Strong performance',
      detail: 'Your logic is sharp. Review the explanations you missed and aim for a perfect run.',
    };
  if (accuracy >= 50)
    return {
      title: 'Good progress',
      detail: 'You have the basics. Read each step-by-step explanation and retry the same level.',
    };
  if (accuracy > 0)
    return {
      title: 'Keep building',
      detail: 'Every mistake is a lesson. Study the reasoning steps, then try a lower difficulty.',
    };
  return {
    title: 'Ready to begin',
    detail: 'Start with a lower difficulty and read each explanation carefully. Progress comes with practice.',
  };
}

export function buildSessionRecord(args: {
  mode: QuizMode;
  difficulty: SessionRecord['difficulty'];
  category: SessionRecord['category'];
  results: QuizResults;
}): SessionRecord {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    at: Date.now(),
    mode: args.mode,
    difficulty: args.difficulty,
    category: args.category,
    total: args.results.total,
    correct: args.results.correct,
    score: args.results.score,
    bestStreak: args.results.bestStreak,
    timeMs: args.results.timeMs,
  };
}
