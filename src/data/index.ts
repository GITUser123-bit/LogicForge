import type { CategoryId, Difficulty, Question } from '../types';
import { CATEGORIES, DIFFICULTIES } from './constants';
import { generateNumberSeries, generateLetterSeries, generateOddOneOut, generateMissingNumbers, generatePatternRecognition } from './generators/numberAndLetters';
import { generateCoding, generateAnalogies, generateDirection, generateBloodRelations, generateOrdering } from './generators/verbal';
import { generateLogicalDeduction, generateStatementConclusion } from './generators/logic';
import { generateMathematicalReasoning } from './generators/math';
import { spatialQuestions } from './handcrafted/spatial';
import { advancedQuestions } from './handcrafted/advanced';

const GENERATORS: Record<
  Exclude<
    CategoryId,
    'spatial-reasoning' | 'advanced-puzzles'
  >,
  (difficulty: Difficulty, count?: number) => Question[]
> = {
  'number-series': generateNumberSeries,
  'letter-series': generateLetterSeries,
  'odd-one-out': generateOddOneOut,
  'logical-deduction': generateLogicalDeduction,
  'coding-decoding': generateCoding,
  'mathematical-reasoning': generateMathematicalReasoning,
  'pattern-recognition': generatePatternRecognition,
  'missing-numbers': generateMissingNumbers,
  analogies: generateAnalogies,
  'direction-distance': generateDirection,
  'blood-relations': generateBloodRelations,
  'statement-conclusion': generateStatementConclusion,
  'ordering-ranking': generateOrdering,
};

const HANDCRAFTED: Partial<Record<CategoryId, Question[]>> = {
  'spatial-reasoning': spatialQuestions,
  'advanced-puzzles': advancedQuestions,
};

const difficultyCache = new Map<Difficulty, Question[]>();

/** All questions for one difficulty, generated once and cached. */
export function getQuestionsForDifficulty(difficulty: Difficulty): Question[] {
  const cached = difficultyCache.get(difficulty);
  if (cached) return cached;

  const questions: Question[] = [];
  for (const category of CATEGORIES) {
    const handcrafted = HANDCRAFTED[category.id];
    if (handcrafted) {
      questions.push(...handcrafted.filter((q) => q.difficulty === difficulty));
      continue;
    }
    const generator = GENERATORS[category.id as keyof typeof GENERATORS];
    if (generator) questions.push(...generator(difficulty));
  }
  difficultyCache.set(difficulty, questions);
  return questions;
}

export function getAllQuestions(): Question[] {
  return DIFFICULTIES.flatMap((d) => getQuestionsForDifficulty(d.id));
}

export function getPool(difficulty: Difficulty, category: CategoryId | 'all' = 'all'): Question[] {
  const all = getQuestionsForDifficulty(difficulty);
  return category === 'all' ? all : all.filter((q) => q.category === category);
}

export interface AvailabilityEntry {
  total: number;
  byCategory: Record<CategoryId, number>;
}

/** Number of questions that exist for each category at a difficulty. */
export function getAvailability(difficulty: Difficulty): AvailabilityEntry {
  const pool = getQuestionsForDifficulty(difficulty);
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as Record<CategoryId, number>;
  pool.forEach((q) => {
    byCategory[q.category] += 1;
  });
  return { total: pool.length, byCategory };
}

export function getQuestionById(id: string): Question | undefined {
  for (const difficulty of DIFFICULTIES) {
    const found = difficultyCache.get(difficulty.id)?.find((q) => q.id === id);
    if (found) return found;
  }
  return getAllQuestions().find((q) => q.id === id);
}
