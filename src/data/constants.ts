import type { CategoryId, Difficulty, TimerChoice, ToneName } from '../types';

export interface DifficultyMeta {
  id: Difficulty;
  label: string;
  short: string;
  blurb: string;
  tone: ToneName;
  dots: number;
  points: number;
}

export const DIFFICULTIES: DifficultyMeta[] = [
  {
    id: 'very-easy',
    label: 'Very Easy',
    short: 'Starter',
    blurb: 'Simple patterns and number sequences to warm up your brain.',
    tone: 'mint',
    dots: 1,
    points: 10,
  },
  {
    id: 'easy',
    label: 'Easy',
    short: 'Explorer',
    blurb: 'Basic deduction, analogies and friendly little puzzles.',
    tone: 'sky',
    dots: 2,
    points: 20,
  },
  {
    id: 'medium',
    label: 'Medium',
    short: 'Thinker',
    blurb: 'Multi-step reasoning, codes and missing numbers.',
    tone: 'amber',
    dots: 3,
    points: 30,
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    short: 'Analyst',
    blurb: 'Complex sequences and statement based conclusions.',
    tone: 'coral',
    dots: 4,
    points: 40,
  },
  {
    id: 'hard',
    label: 'Hard',
    short: 'Strategist',
    blurb: 'Advanced maths, deep deductions and tricky puzzles.',
    tone: 'violet',
    dots: 5,
    points: 50,
  },
  {
    id: 'extreme',
    label: 'Extreme',
    short: 'Mastermind',
    blurb: 'Multi-layered puzzles for advanced problem solvers.',
    tone: 'rose',
    dots: 6,
    points: 60,
  },
];

export const DIFFICULTY_MAP: Record<Difficulty, DifficultyMeta> = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.id, d]),
) as Record<Difficulty, DifficultyMeta>;

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  icon: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'number-series',
    label: 'Number Series',
    icon: 'sequence',
    description: 'Spot the rule that connects a row of numbers and predict what comes next.',
  },
  {
    id: 'letter-series',
    label: 'Letter Series',
    icon: 'letters',
    description: 'Follow alphabetical patterns, shifts and alternating letter rules.',
  },
  {
    id: 'odd-one-out',
    label: 'Odd One Out',
    icon: 'search',
    description: 'Compare numbers, letters and properties to find the ringer in the group.',
  },
  {
    id: 'logical-deduction',
    label: 'Logical Deduction',
    icon: 'brain',
    description: 'Use syllogisms and set logic to draw the one conclusion that must follow.',
  },
  {
    id: 'coding-decoding',
    label: 'Coding and Decoding',
    icon: 'code',
    description: 'Crack shifted letters, number codes and hidden word rules.',
  },
  {
    id: 'mathematical-reasoning',
    label: 'Mathematical Reasoning',
    icon: 'calculator',
    description: 'Work out ages, averages, ratios and discounts with clean maths.',
  },
  {
    id: 'spatial-reasoning',
    label: 'Spatial Reasoning',
    icon: 'cube',
    description: 'Visualise folding, painted cubes, mirrors and three dimensional shapes.',
  },
  {
    id: 'pattern-recognition',
    label: 'Pattern Recognition',
    icon: 'shapes',
    description: 'Find the rhythm in shapes, letters and mixed visual patterns.',
  },
  {
    id: 'missing-numbers',
    label: 'Missing Numbers',
    icon: 'grid',
    description: 'Fill the gap in number grids, equations and number analogies.',
  },
  {
    id: 'analogies',
    label: 'Analogies',
    icon: 'link',
    description: 'Understand relationships, then match them with the right pair.',
  },
  {
    id: 'direction-distance',
    label: 'Direction and Distance',
    icon: 'compass',
    description: 'Trace turns and steps to find a final direction or distance.',
  },
  {
    id: 'blood-relations',
    label: 'Blood Relations',
    icon: 'users',
    description: 'Decode family statements to find how two people are related.',
  },
  {
    id: 'statement-conclusion',
    label: 'Statement and Conclusion',
    icon: 'quote',
    description: 'Reason with if-then statements and decide which ending must be true.',
  },
  {
    id: 'ordering-ranking',
    label: 'Ordering and Ranking',
    icon: 'bars',
    description: 'Work out positions in a line, a class or a height order.',
  },
  {
    id: 'advanced-puzzles',
    label: 'Advanced Puzzles',
    icon: 'puzzle',
    description: 'Classic brain teasers that reward careful, patient reasoning.',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryMeta>;

export const TIMER_SECONDS: Record<Exclude<TimerChoice, 'off'>, number> = {
  relaxed: 120,
  standard: 60,
  fast: 30,
};

export const QUIZ_LENGTHS = [5, 10, 15, 20] as const;

export const SITE_URL = 'https://gituser123-bit.github.io/LogicForge';
