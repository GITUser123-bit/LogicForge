import type { CategoryId, Difficulty, Diagram, Question } from '../types';
import type { Rng } from '../lib/random';

export interface WrongChoice {
  text: string;
  why: string;
}

export interface Draft {
  prompt: string;
  correct: string;
  wrongs: WrongChoice[];
  whyCorrect: string;
  steps: string[];
  diagram?: Diagram;
  timeLimit?: number;
}

interface Meta {
  id: string;
  difficulty: Difficulty;
  category: CategoryId;
}

/**
 * Build a multiple choice question with a shuffled, de-duplicated option list.
 * Returns null when there are not enough distinct options, so callers can retry.
 */
export function buildQuestion(meta: Meta, draft: Draft, rng: Rng): Question | null {
  if (!draft.correct.trim()) return null;
  const used = new Set<string>([draft.correct.trim()]);
  const wrongs: WrongChoice[] = [];
  for (const wrong of draft.wrongs) {
    const text = wrong.text.trim();
    if (!text || used.has(text)) continue;
    used.add(text);
    wrongs.push({ text, why: wrong.why });
    if (wrongs.length === 3) break;
  }
  if (wrongs.length < 2) return null;

  const entries = [
    { text: draft.correct.trim(), why: '' },
    ...wrongs.map((w) => ({ text: w.text, why: w.why })),
  ];
  const shuffled = rng.shuffle(entries);
  const answerIndex = shuffled.findIndex((entry) => entry.text === draft.correct.trim());
  const optionFeedback: Record<number, string> = {};
  shuffled.forEach((entry, index) => {
    if (index !== answerIndex) optionFeedback[index] = entry.why;
  });

  return {
    id: meta.id,
    difficulty: meta.difficulty,
    category: meta.category,
    prompt: draft.prompt,
    options: shuffled.map((entry) => entry.text),
    answerIndex,
    whyCorrect: draft.whyCorrect,
    steps: draft.steps,
    optionFeedback,
    diagram: draft.diagram,
    timeLimit: draft.timeLimit,
  };
}

/**
 * Define a hand written question using the correct option text instead of an index.
 * Throws at module load if the answer is missing, so content errors surface in tests.
 */
export function hq(args: {
  id: string;
  difficulty: Difficulty;
  category: CategoryId;
  prompt: string;
  options: string[];
  answer: string;
  whyCorrect: string;
  steps: string[];
  feedback: Record<string, string>;
  diagram?: Diagram;
  timeLimit?: number;
}): Question {
  const answerIndex = args.options.indexOf(args.answer);
  if (answerIndex < 0) {
    throw new Error(`[logicforge] Handcrafted answer "${args.answer}" is not in ${args.id}`);
  }
  if (new Set(args.options).size !== args.options.length) {
    throw new Error(`[logicforge] Duplicate options in ${args.id}`);
  }
  const optionFeedback: Record<number, string> = {};
  args.options.forEach((option, index) => {
    if (index === answerIndex) return;
    const why = args.feedback[option];
    if (!why) {
      throw new Error(`[logicforge] Missing feedback for "${option}" in ${args.id}`);
    }
    optionFeedback[index] = why;
  });
  if (args.steps.length === 0) {
    throw new Error(`[logicforge] Missing steps in ${args.id}`);
  }
  return {
    id: args.id,
    difficulty: args.difficulty,
    category: args.category,
    prompt: args.prompt,
    options: args.options,
    answerIndex,
    whyCorrect: args.whyCorrect,
    steps: args.steps,
    optionFeedback,
    diagram: args.diagram,
    timeLimit: args.timeLimit,
  };
}

/** Generate `count` unique questions with a safety cap on retries. */
export function generateMany(
  count: number,
  makeOne: (index: number) => Question | null,
): Question[] {
  const out: Question[] = [];
  const seen = new Set<string>();
  let index = 0;
  let guard = 0;
  while (out.length < count && guard < count * 25) {
    const question = makeOne(index);
    if (question) {
      const key = question.prompt + '|' + question.options.join('|');
      if (!seen.has(key)) {
        seen.add(key);
        out.push(question);
        index += 1;
      }
    }
    guard += 1;
  }
  return out;
}

export const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function letterAt(position: number): string {
  return letters[((position % 26) + 26) % 26];
}

export function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function singular(word: string): string {
  return word.replace(/s$/, '');
}
