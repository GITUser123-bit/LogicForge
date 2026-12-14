import type { Difficulty, Question, ShapeSpec } from '../../types';
import { Rng } from '../../lib/random';
import { buildQuestion, generateMany, letterAt, type Draft } from '../factory';

/* ------------------------------------------------------------------ */
/* Number series                                                       */
/* ------------------------------------------------------------------ */

type SeriesKind =
  | 'arithmetic'
  | 'geometric'
  | 'diffIncrease'
  | 'alternating'
  | 'interleaved'
  | 'squares'
  | 'cubes'
  | 'fibonacci'
  | 'altMultiply'
  | 'diffDouble'
  | 'quadratic'
  | 'primes'
  | 'composite';

const SERIES_KINDS: Record<Difficulty, SeriesKind[]> = {
  'very-easy': ['arithmetic', 'geometric', 'squares', 'diffIncrease'],
  easy: ['arithmetic', 'geometric', 'diffIncrease', 'alternating'],
  medium: ['alternating', 'interleaved', 'squares', 'diffDouble', 'geometric'],
  intermediate: ['fibonacci', 'cubes', 'altMultiply', 'interleaved', 'diffDouble'],
  hard: ['fibonacci', 'altMultiply', 'quadratic', 'diffDouble', 'alternating'],
  extreme: ['quadratic', 'interleaved', 'composite', 'primes', 'altMultiply'],
};

function seriesPrompt(): string {
  return 'Which number continues the series?';
}

function seriesDraft(
  kind: SeriesKind,
  difficulty: Difficulty,
  rng: Rng,
): Draft {
  if (kind === 'arithmetic') {
    const start = rng.int(1, difficulty === 'very-easy' ? 6 : 14);
    const step =
      difficulty === 'very-easy' ? rng.int(1, 3) : difficulty === 'easy' ? rng.int(4, 9) : rng.int(2, 12);
    const terms = [start, start + step, start + 2 * step, start + 3 * step];
    const next = start + 4 * step;
    const last = terms[3];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `Each number grows by ${step}, so ${last} + ${step} = ${next}.`,
      steps: [
        'Look at the gap between consecutive numbers.',
        `Every gap is the same: ${terms[1]} − ${terms[0]} = ${step}, ${terms[2]} − ${terms[1]} = ${step}, and so on.`,
        `The rule is "add ${step}". Apply it once more: ${last} + ${step} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(next + 1),
          why: `This adds ${step + 1}. The common difference in the series is exactly ${step}.`,
        },
        {
          text: String(last + 2 * step),
          why: `This skips one step. The next number is only ${step} more than ${last}.`,
        },
        {
          text: String(last * 2),
          why: `This doubles ${last}. The series uses repeated addition of ${step}, not doubling.`,
        },
      ],
    };
  }

  if (kind === 'geometric') {
    const factor = rng.int(2, difficulty === 'easy' || difficulty === 'medium' ? 3 : 4);
    const start = rng.int(1, 4);
    const terms = [start, start * factor, start * factor ** 2, start * factor ** 3];
    const next = start * factor ** 4;
    const last = terms[3];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `Each term is multiplied by ${factor}, so ${last} × ${factor} = ${next}.`,
      steps: [
        'Compare each number with the one before it.',
        `Every term is ${factor} times the previous term: ${terms[1]} = ${terms[0]} × ${factor}, and ${terms[2]} = ${terms[1]} × ${factor}.`,
        `Multiply the last term by ${factor}: ${last} × ${factor} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(last * (factor + 1)),
          why: `This multiplies by ${factor + 1}. Every step in the series uses a factor of exactly ${factor}.`,
        },
        {
          text: String(last + factor),
          why: `This adds ${factor} instead of multiplying by ${factor}.`,
        },
        {
          text: String(next - factor),
          why: `This is ${factor} too small. ${last} × ${factor} = ${next}.`,
        },
      ],
    };
  }

  if (kind === 'diffIncrease') {
    const start = rng.int(1, 8);
    const firstGap = rng.int(1, difficulty === 'very-easy' ? 2 : 4);
    const grow = rng.int(1, 2);
    const gaps = [firstGap, firstGap + grow, firstGap + 2 * grow];
    const terms = [start];
    gaps.forEach((gap) => terms.push(terms[terms.length - 1] + gap));
    const lastGap = gaps[gaps.length - 1];
    const nextGap = lastGap + grow;
    const next = terms[terms.length - 1] + nextGap;
    const last = terms[terms.length - 1];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The gaps grow by ${grow} each time: ${last} + ${nextGap} = ${next}.`,
      steps: [
        `Write the gaps: ${gaps.join(', ')}.`,
        `Each gap is ${grow} larger than the one before it, so the next gap is ${nextGap}.`,
        `${last} + ${nextGap} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(last + lastGap),
          why: `This repeats the previous gap of ${lastGap}. The gaps increase by ${grow}, so the next gap is ${nextGap}.`,
        },
        {
          text: String(next + grow),
          why: `This overshoots by ${grow}. The next gap is ${nextGap}, not ${nextGap + grow}.`,
        },
        {
          text: String(next - grow),
          why: `This uses ${nextGap - grow} as the gap. The gap grows to ${nextGap}.`,
        },
      ],
    };
  }

  if (kind === 'alternating') {
    const add = rng.int(2, 9);
    const sub = rng.int(2, add - 1 > 2 ? add - 1 : 2);
    const start = rng.int(5, 20);
    const terms = [start];
    for (let i = 0; i < 4; i += 1) {
      terms.push(i % 2 === 0 ? terms[terms.length - 1] + add : terms[terms.length - 1] - sub);
    }
    const last = terms[terms.length - 1];
    const next = last - sub;
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The series alternates "+${add}, −${sub}". The last step was +${add}, so now subtract ${sub}: ${last} − ${sub} = ${next}.`,
      steps: [
        `Check the changes: +${add}, −${sub}, +${add}, −${sub}.`,
        'The operations alternate, so the next operation is a subtraction.',
        `${last} − ${sub} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(last + add),
          why: `This repeats the addition. After +${add} comes −${sub}.`,
        },
        {
          text: String(last - add),
          why: `This subtracts ${add}, but the subtraction step uses ${sub}.`,
        },
        {
          text: String(last + sub),
          why: `This adds ${sub} instead of subtracting it.`,
        },
      ],
    };
  }

  if (kind === 'interleaved') {
    const a = rng.int(1, 6);
    const d1 = rng.int(2, 5);
    const b = rng.int(2, 9);
    const d2 = rng.int(3, 7);
    const odds = [a, a + d1, a + 2 * d1, a + 3 * d1];
    const evens = [b, b + d2, b + 2 * d2];
    const terms: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      terms.push(odds[i], evens[i]);
    }
    const next = odds[3];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `There are two interleaved series. The odd positions add ${d1}, so the next term is ${terms[4]} + ${d1} = ${next}.`,
      steps: [
        `Split the series into odd and even positions.`,
        `Odd positions: ${odds.slice(0, 3).join(', ')}, … (add ${d1}). Even positions: ${evens.join(', ')}, … (add ${d2}).`,
        `The next term continues the odd-position series: ${odds[2]} + ${d1} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(evens[2] + d2),
          why: `This continues the even-position series, but the next place belongs to the odd-position series.`,
        },
        {
          text: String(terms[terms.length - 1] + d1),
          why: `This adds ${d1} to the previous term, but consecutive terms belong to different series.`,
        },
        {
          text: String(next + d1),
          why: `This skips ahead one step in the odd-position series.`,
        },
      ],
    };
  }

  if (kind === 'squares' || kind === 'cubes') {
    const square = kind === 'squares';
    const offset =
      difficulty === 'very-easy' ? 0 : difficulty === 'easy' ? rng.int(0, 1) : rng.int(0, 4);
    const roots = [2, 3, 4, 5];
    const terms = roots.map((n) => (square ? n * n : n * n * n) + offset);
    const nextRoot = 6;
    const next = (square ? nextRoot * nextRoot : nextRoot ** 3) + offset;
    const last = terms[3];
    const lastDiff = last - terms[2];
    const nextDiff = next - last;
    const power = square ? 'square' : 'cube';
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The numbers are ${power}s${offset ? ` plus ${offset}` : ''}: ${nextRoot}${square ? '²' : '³'}${offset ? ` + ${offset}` : ''} = ${next}.`,
      steps: [
        `Recognise the numbers: ${roots.map((n) => (square ? `${n}²` : `${n}³`)).join(', ')}${offset ? ` (each plus ${offset})` : ''}.`,
        `The next ${power} is ${nextRoot}${square ? '²' : '³'} = ${square ? 36 : 216}.`,
        `${offset ? `Add ${offset}: ` : ''}${next} is the next term.`,
      ],
      wrongs: [
        {
          text: String(next + 1),
          why: `${next + 1} is not ${nextRoot}${square ? '²' : '³'}${offset ? ` + ${offset}` : ''}. The pattern is a ${power} pattern.`,
        },
        {
          text: String(last + lastDiff),
          why: `This repeats the previous gap of ${lastDiff}. The gaps of ${power}s grow, so the next gap is ${nextDiff}.`,
        },
        {
          text: String(next + nextDiff),
          why: `This overshoots. The correct next ${power} ${offset ? `with ${offset} added ` : ''}is ${next}.`,
        },
      ],
    };
  }

  if (kind === 'fibonacci') {
    let a = rng.int(1, 4);
    let b = rng.int(2, 6);
    const terms = [a, b];
    for (let i = 0; i < 3; i += 1) {
      terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
    }
    const next = terms[terms.length - 1] + terms[terms.length - 2];
    const last = terms[terms.length - 1];
    const prev = terms[terms.length - 2];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `Each term is the sum of the two before it: ${last} + ${prev} = ${next}.`,
      steps: [
        `Check the third term: ${terms[0]} + ${terms[1]} = ${terms[2]}.`,
        `The same rule continues: ${terms[2]} + ${terms[3]} = ${terms[4]}.`,
        `So ${last} + ${prev} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(last + prev + 1),
          why: `This is one too high. The rule adds exactly the two previous terms: ${last} + ${prev}.`,
        },
        {
          text: String(last * 2),
          why: `Doubling works only when the two previous terms are equal. Here ${prev} + ${last} = ${next}.`,
        },
        {
          text: String(last + (last - prev)),
          why: `This repeats the previous gap of ${last - prev}. Each term is the sum of the two before it.`,
        },
      ],
    };
  }

  if (kind === 'altMultiply') {
    const factors = [2, 3];
    let current = rng.int(1, 3);
    const terms = [current];
    for (let i = 0; i < 4; i += 1) {
      current *= factors[i % 2];
      terms.push(current);
    }
    const next = current * factors[terms.length % 2 === 0 ? 0 : 1];
    const last = current;
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The factors alternate ×2, ×3. The last step was ×${factors[(terms.length - 1) % 2]}, so next multiply by ${next / last}: ${last} × ${next / last} = ${next}.`,
      steps: [
        `Check the ratios: ×${terms[1] / terms[0]}, ×${terms[2] / terms[1]}, ×${terms[3] / terms[2]}.`,
        'The multipliers alternate between 2 and 3.',
        `After ×${last / terms[terms.length - 2]}, multiply by ${next / last}: ${last} × ${next / last} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(last * 2),
          why: `This uses ×2, but the multipliers alternate, and the next one is ×${next / last}.`,
        },
        {
          text: String(last + next / last),
          why: `This adds ${next / last} instead of multiplying by it.`,
        },
        {
          text: String(last * 6),
          why: `This applies both ×2 and ×3 at once. Only one multiplier applies per step.`,
        },
      ],
    };
  }

  if (kind === 'diffDouble') {
    const start = rng.int(1, 5);
    let gap = rng.int(1, 3);
    const terms = [start];
    for (let i = 0; i < 3; i += 1) {
      terms.push(terms[terms.length - 1] + gap);
      gap *= 2;
    }
    const next = terms[terms.length - 1] + gap;
    const last = terms[terms.length - 1];
    const lastGap = gap / 2;
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The gaps double each time: ${lastGap}, then ${gap}. So ${last} + ${gap} = ${next}.`,
      steps: [
        `Write the gaps: ${terms[1] - terms[0]}, ${terms[2] - terms[1]}, ${terms[3] - terms[2]}.`,
        'Each gap is twice the previous gap.',
        `The next gap is ${gap}, so ${last} + ${gap} = ${next}.`,
      ],
      wrongs: [
        {
          text: String(last + lastGap),
          why: `This repeats the previous gap of ${lastGap}. The gaps double, so the next gap is ${gap}.`,
        },
        {
          text: String(last + gap * 2),
          why: `This doubles the gap twice. The next gap is exactly ${gap}.`,
        },
        {
          text: String(next + gap),
          why: `This adds another full gap. Only ${gap} is added once.`,
        },
      ],
    };
  }

  if (kind === 'quadratic') {
    const offset = rng.int(0, 3);
    const roots = [1, 2, 3, 4];
    const terms = roots.map((n) => n * n + n + offset);
    const next = 25 + 5 + offset;
    const last = terms[3];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The terms follow n² + n${offset ? ` + ${offset}` : ''} for n = 1, 2, 3, …: 5² + 5 ${offset ? `+ ${offset} ` : ''}= ${next}.`,
      steps: [
        `Test the formula n² + n${offset ? ` + ${offset}` : ''} on the visible terms: ${terms.join(', ')}.`,
        `For n = 5: 5² + 5${offset ? ` + ${offset}` : ''} = ${next}.`,
        `The next term is ${next}.`,
      ],
      wrongs: [
        {
          text: String(last + 9),
          why: `This assumes a constant gap of 9. The gaps themselves grow by 2 each time.`,
        },
        {
          text: String(next + 2),
          why: `This is two beyond the formula result. 5² + 5${offset ? ` + ${offset}` : ''} = ${next}.`,
        },
        {
          text: String(next - 2),
          why: `This is two below the formula result. Check 5² + 5${offset ? ` + ${offset}` : ''}.`,
        },
      ],
    };
  }

  if (kind === 'primes') {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
    const startIndex =
      difficulty === 'extreme' ? rng.int(2, 4) : rng.int(0, 2);
    const terms = primes.slice(startIndex, startIndex + 4);
    const next = primes[startIndex + 4];
    const last = terms[3];
    return {
      prompt: seriesPrompt(),
      correct: String(next),
      diagram: { kind: 'series', items: [...terms.map(String), '?'] },
      whyCorrect: `The series lists consecutive prime numbers. The next prime after ${last} is ${next}.`,
      steps: [
        'Test each number for factors. Each one is divisible only by 1 and itself.',
        `These are consecutive primes: ${terms.join(', ')}.`,
        `The next prime after ${last} is ${next}.`,
      ],
      wrongs: [
        {
          text: String(last + 2),
          why: `${last + 2} is not prime; the next prime after ${last} is ${next}.`,
        },
        {
          text: String(last + 1),
          why: `${last + 1} is even, so it is not prime (and ${last} + 1 is not the next prime).`,
        },
        {
          text: String(last + 4),
          why: `${last + 4} is composite. The series needs the next prime, ${next}.`,
        },
      ],
    };
  }

  // composite
  const start = rng.int(1, 3);
  const terms = [start];
  for (let i = 1; i < 5; i += 1) {
    terms.push(i % 2 === 1 ? terms[terms.length - 1] * 2 + 1 : terms[terms.length - 1] + 3);
  }
  const last = terms[terms.length - 1];
  const next = last * 2 + 1;
  return {
    prompt: seriesPrompt(),
    correct: String(next),
    diagram: { kind: 'series', items: [...terms.map(String), '?'] },
    whyCorrect: `The rule alternates "×2 + 1" and "+3". The last step was +3, so now ×2 + 1: ${last} × 2 + 1 = ${next}.`,
    steps: [
      `Trace the changes: ${terms[0]} → ${terms[1]} (×2 + 1), ${terms[1]} → ${terms[2]} (+3).`,
      'The two operations alternate without a change in rule.',
      `The next operation is ×2 + 1: ${last} × 2 + 1 = ${next}.`,
    ],
    wrongs: [
      {
        text: String(last + 3),
        why: `This repeats "+3", but the rule alternates with "×2 + 1".`,
      },
      {
        text: String(last * 2),
        why: `This forgets the "+1" part of the rule.`,
      },
      {
        text: String(next + 1),
        why: `This applies "+1" twice. ${last} × 2 + 1 = ${next}.`,
      },
    ],
  };
}

export function generateNumberSeries(difficulty: Difficulty, count = 14): Question[] {
  const rng = new Rng(`number-series:${difficulty}`);
  return generateMany(count, (i) => {
    const kinds = SERIES_KINDS[difficulty];
    const kind = kinds[i % kinds.length];
    const draft = seriesDraft(kind, difficulty, rng);
    return buildQuestion(
      { id: `gen-ns-${difficulty}-${i}`, difficulty, category: 'number-series' },
      draft,
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Letter series                                                       */
/* ------------------------------------------------------------------ */

type LetterKind = 'constant' | 'increasing' | 'decreasing' | 'alternating' | 'interleaved';

const LETTER_KINDS: Record<Difficulty, LetterKind[]> = {
  'very-easy': ['constant', 'increasing'],
  easy: ['constant', 'increasing', 'alternating'],
  medium: ['increasing', 'decreasing', 'alternating'],
  intermediate: ['increasing', 'interleaved', 'alternating'],
  hard: ['interleaved', 'increasing', 'decreasing'],
  extreme: ['interleaved', 'increasing', 'alternating'],
};

function letterDraft(difficulty: Difficulty, kind: LetterKind, rng: Rng): Draft {
  const pos = (letter: string) => letter.charCodeAt(0) - 64;
  const seqToLetters = (nums: number[]) => nums.map(letterAt);

  if (kind === 'constant') {
    const shift = rng.int(1, difficulty === 'very-easy' ? 2 : 4);
    const start = rng.int(1, 20);
    const nums = [start, start + shift, start + 2 * shift, start + 3 * shift];
    const next = start + 4 * shift;
    const terms = seqToLetters(nums);
    const nextLetter = letterAt(next);
    return {
      prompt: 'Which letter comes next?',
      correct: nextLetter,
      diagram: { kind: 'series', items: [...terms, '?'] },
      whyCorrect: `Each letter moves forward ${shift} place${shift > 1 ? 's' : ''}, so ${terms[3]} + ${shift} = ${nextLetter}.`,
      steps: [
        `Write the alphabet positions: ${terms.map((l) => `${l}=${pos(l)}`).join(', ')}.`,
        `Every step is +${shift}.`,
        `The last position ${pos(terms[3])} + ${shift} = ${next}, which is ${nextLetter}.`,
      ],
      wrongs: [
        {
          text: letterAt(next + 1),
          why: `${letterAt(next + 1)} is a shift of ${shift + 1}. Every step in the series is +${shift}.`,
        },
        {
          text: letterAt(next - 1),
          why: `${letterAt(next - 1)} is one position too early. The next step is +${shift}.`,
        },
        {
          text: letterAt(next + shift),
          why: `This takes two steps at once. One step is ${shift} positions.`,
        },
      ],
    };
  }

  if (kind === 'increasing') {
    const start = rng.int(1, 12);
    const first = rng.int(1, 2);
    const gaps = [first, first + 1, first + 2, first + 3];
    const nums = [start];
    gaps.slice(0, 3).forEach((gap) => nums.push(nums[nums.length - 1] + gap));
    const next = nums[nums.length - 1] + gaps[3];
    const terms = seqToLetters(nums);
    const nextLetter = letterAt(next);
    return {
      prompt: 'Which letter comes next?',
      correct: nextLetter,
      diagram: { kind: 'series', items: [...terms, '?'] },
      whyCorrect: `The jumps grow: +${first}, +${first + 1}, +${first + 2}, so the next jump is +${first + 3}: ${terms[terms.length - 1]} + ${first + 3} = ${nextLetter}.`,
      steps: [
        `Convert to positions: ${terms.map((l) => `${l}=${pos(l)}`).join(', ')}.`,
        `The gaps are +${first}, +${first + 1}, +${first + 2}, increasing by 1.`,
        `The next gap is +${first + 3}, giving position ${next} = ${nextLetter}.`,
      ],
      wrongs: [
        {
          text: letterAt(next - 1),
          why: `${letterAt(next - 1)} is one position short. The next jump is +${first + 3}.`,
        },
        {
          text: letterAt(next + 1),
          why: `${letterAt(next + 1)} jumps one too far. The gap after ${terms[terms.length - 1]} is ${first + 3}.`,
        },
        {
          text: letterAt(nums[nums.length - 1] + first + 2),
          why: `This repeats the previous gap of ${first + 2}. The gaps grow by 1 each time.`,
        },
      ],
    };
  }

  if (kind === 'decreasing') {
    const start = rng.int(18, 26);
    const gap = rng.int(2, 4);
    const nums = [start, start - gap, start - 2 * gap, start - 3 * gap];
    const next = start - 4 * gap;
    const terms = seqToLetters(nums);
    const nextLetter = letterAt(next);
    return {
      prompt: 'Which letter comes next?',
      correct: nextLetter,
      diagram: { kind: 'series', items: [...terms, '?'] },
      whyCorrect: `Each letter moves back ${gap} places, so ${terms[3]} − ${gap} = ${nextLetter}.`,
      steps: [
        `Convert to positions: ${terms.map((l) => `${l}=${pos(l)}`).join(', ')}.`,
        `Every step is −${gap}.`,
        `The next position is ${next}, which is ${nextLetter}.`,
      ],
      wrongs: [
        {
          text: letterAt(next + 1),
          why: `${letterAt(next + 1)} is one place too far forward. Each step moves back ${gap}.`,
        },
        {
          text: letterAt(next - 1),
          why: `${letterAt(next - 1)} is one place too far back. The step is exactly ${gap}.`,
        },
        {
          text: letterAt(next + gap),
          why: `This adds instead of subtracting. The series moves backwards.`,
        },
      ],
    };
  }

  if (kind === 'alternating') {
    const forward = rng.int(2, 4);
    const backward = rng.int(1, forward - 1);
    let position = rng.int(6, 16);
    const nums = [position];
    for (let i = 0; i < 4; i += 1) {
      position += i % 2 === 0 ? forward : -backward;
      nums.push(position);
    }
    const next = position + forward;
    const terms = seqToLetters(nums);
    const nextLetter = letterAt(next);
    return {
      prompt: 'Which letter comes next?',
      correct: nextLetter,
      diagram: { kind: 'series', items: [...terms, '?'] },
      whyCorrect: `The series alternates +${forward} and −${backward}. The last change was −${backward}, so now add ${forward}: ${terms[terms.length - 1]} + ${forward} = ${nextLetter}.`,
      steps: [
        `Positions: ${nums.join(', ')}.`,
        `The steps alternate +${forward}, −${backward}, +${forward}, −${backward}.`,
        `The next step is +${forward}, giving position ${next} = ${nextLetter}.`,
      ],
      wrongs: [
        {
          text: letterAt(next - backward),
          why: `This repeats the backward step. After −${backward} the series adds ${forward}.`,
        },
        {
          text: letterAt(next + forward),
          why: `This takes two forward steps. Only +${forward} applies now.`,
        },
        {
          text: letterAt(next - 1),
          why: `${letterAt(next - 1)} is one position short. The step is +${forward}.`,
        },
      ],
    };
  }

  // interleaved
  const oddStart = rng.int(1, 8);
  const evenStart = rng.int(14, 22);
  const oddGap = rng.int(1, 3);
  const evenGap = rng.int(1, 3);
  const odds = [oddStart, oddStart + oddGap, oddStart + 2 * oddGap, oddStart + 3 * oddGap];
  const evens = [evenStart, evenStart + evenGap, evenStart + 2 * evenGap];
  const nums: number[] = [];
  for (let i = 0; i < 3; i += 1) nums.push(odds[i], evens[i]);
  const next = odds[3];
  const terms = seqToLetters(nums);
  const nextLetter = letterAt(next);
  return {
    prompt: 'Which letter comes next?',
    correct: nextLetter,
    diagram: { kind: 'series', items: [...terms, '?'] },
    whyCorrect: `Two series alternate. The odd places step +${oddGap}; the next term continues that series: ${letterAt(odds[2])} + ${oddGap} = ${nextLetter}.`,
    steps: [
      `Odd places: ${odds.slice(0, 3).map(letterAt).join(', ')} (add ${oddGap}). Even places: ${evens.map(letterAt).join(', ')} (add ${evenGap}).`,
      'The next term is in an odd place.',
      `${letterAt(odds[2])} + ${oddGap} = ${nextLetter}.`,
    ],
    wrongs: [
      {
        text: letterAt(evens[2] + evenGap),
        why: `This continues the even-place series, but the next term belongs to the odd-place series.`,
      },
      {
        text: letterAt(next - oddGap),
        why: `This repeats the previous odd-place letter instead of the next one.`,
      },
      {
        text: letterAt(next + oddGap),
        why: `This skips one odd-place step. The next step is +${oddGap}.`,
      },
    ],
  };
}

export function generateLetterSeries(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`letter-series:${difficulty}`);
  return generateMany(count, (i) => {
    const kinds = LETTER_KINDS[difficulty];
    const kind = kinds[i % kinds.length];
    const draft = letterDraft(difficulty, kind, rng);
    return buildQuestion(
      { id: `gen-ls-${difficulty}-${i}`, difficulty, category: 'letter-series' },
      draft,
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Odd one out                                                         */
/* ------------------------------------------------------------------ */

export function generateOddOneOut(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`odd-one-out:${difficulty}`);
  const modes =
    difficulty === 'very-easy' || difficulty === 'easy'
      ? ['squares', 'primes', 'multiples', 'vowels']
      : difficulty === 'medium' || difficulty === 'intermediate'
        ? ['squares', 'primes', 'powers', 'multiples', 'parity']
        : ['primes', 'powers', 'multiples', 'parity', 'cubes'];

  return generateMany(count, (i) => {
    const mode = modes[i % modes.length];
    let draft: Draft;

    if (mode === 'squares') {
      const roots = rng.sample([2, 3, 4, 5, 6, 7], 3);
      const squares = roots.map((r) => r * r);
      const impostor = rng.pick(
        [26, 50, 65, 82, 101, 122].filter((n) => !squares.includes(n) && !Number.isInteger(Math.sqrt(n))),
      );
      const options = rng.shuffle([...squares, impostor]);
      draft = {
        prompt: 'Which number is the odd one out?',
        correct: String(impostor),
        whyCorrect: `${squares.join(', ')} are perfect squares, but ${impostor} is not.`,
        steps: [
          `Check each number for a whole-number square root.`,
          squares.map((s) => `${s} = ${Math.sqrt(s)}²`).join(', ') + '.',
          `${impostor} is not a perfect square, so it is the odd one out.`,
        ],
        wrongs: options
          .filter((n) => n !== impostor)
          .slice(0, 3)
          .map((n) => ({
            text: String(n),
            why: `${n} = ${Math.sqrt(n)}², so it belongs with the other perfect squares.`,
          })),
      };
    } else if (mode === 'primes') {
      const primes = rng.sample([7, 11, 13, 17, 19, 23, 29, 31], 3);
      const composites = [15, 21, 25, 27, 33, 35].filter(
        (n) => !primes.includes(n) && !primes.some((p) => n % p === 0),
      );
      const impostor = rng.pick(composites);
      const options = rng.shuffle([...primes, impostor]);
      draft = {
        prompt: 'Which number is the odd one out?',
        correct: String(impostor),
        whyCorrect: `${primes.join(', ')} are prime numbers, but ${impostor} has other factors.`,
        steps: [
          'A prime number has exactly two factors: 1 and itself.',
          primes.map((p) => `${p} is prime`).join(', ') + '.',
          `${impostor} = ${factorPair(impostor)}, so it is composite.`,
        ],
        wrongs: options
          .filter((n) => n !== impostor)
          .slice(0, 3)
          .map((n) => ({
            text: String(n),
            why: `${n} is prime, so it matches the property shared by the other three.`,
          })),
      };
    } else if (mode === 'powers') {
      const base = rng.pick([2, 3]);
      const powers = [1, 2, 3].map((exp) => base ** exp);
      let impostor = base ** 4 + rng.int(1, 5);
      while (powers.includes(impostor)) impostor += 1;
      const options = rng.shuffle([...powers, impostor]);
      draft = {
        prompt: 'Which number is the odd one out?',
        correct: String(impostor),
        whyCorrect: `${powers.join(', ')} are powers of ${base}, but ${impostor} is not.`,
        steps: [
          `The three matching numbers are ${powers.map((p) => `${base}^${Math.log(p) / Math.log(base)} = ${p}`).join(', ')}.`,
          `Each is produced by repeatedly multiplying by ${base}.`,
          `${impostor} is not a power of ${base}, so it is the odd one out.`,
        ],
        wrongs: options
          .filter((n) => n !== impostor)
          .slice(0, 3)
          .map((n) => ({
            text: String(n),
            why: `${n} is a power of ${base}, so it shares the group property.`,
          })),
      };
    } else if (mode === 'multiples') {
      const k = rng.int(3, 9);
      const multiples = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3).map((m) => k * m);
      let impostor = k * rng.int(2, 9) + rng.int(1, k - 1);
      while (impostor % k === 0) impostor += 1;
      const options = rng.shuffle([...multiples, impostor]);
      draft = {
        prompt: 'Which number is the odd one out?',
        correct: String(impostor),
        whyCorrect: `${multiples.join(', ')} are all multiples of ${k}; ${impostor} is not.`,
        steps: [
          `Divide each number by ${k}.`,
          multiples.map((n) => `${n} ÷ ${k} = ${n / k}`).join(', ') + ' are whole numbers.',
          `${impostor} leaves a remainder, so it is the odd one out.`,
        ],
        wrongs: options
          .filter((n) => n !== impostor)
          .slice(0, 3)
          .map((n) => ({
            text: String(n),
            why: `${n} = ${n / k} × ${k}, so it is a multiple of ${k} and fits the group.`,
          })),
      };
    } else if (mode === 'vowels') {
      const vowels = rng.sample(['A', 'E', 'I', 'O', 'U'], 3);
      const consonant = rng.pick(['B', 'D', 'K', 'M', 'R', 'T']);
      const options = rng.shuffle([...vowels, consonant]);
      draft = {
        prompt: 'Which letter is the odd one out?',
        correct: consonant,
        whyCorrect: `${vowels.join(', ')} are vowels, while ${consonant} is a consonant.`,
        steps: [
          'Vowels are A, E, I, O and U.',
          `${vowels.join(', ')} are vowels.`,
          `${consonant} is not a vowel, so it is the odd one out.`,
        ],
        wrongs: vowels.map((v) => ({
          text: v,
          why: `${v} is a vowel, so it matches the group.`,
        })),
      };
    } else {
      const parity = rng.chance(0.5) ? 'even' : 'odd';
      const pool =
        parity === 'even'
          ? [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]
          : [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
      const opposite = parity === 'even' ? [1, 3, 5, 7] : [2, 4, 6, 8];
      const letters = rng.sample(pool, 3).map(letterAt);
      const impostor = rng.pick(opposite.map(letterAt));
      const options = rng.shuffle([...letters, impostor]);
      draft = {
        prompt: 'Which letter is the odd one out? (Use alphabet positions, A = 1.)',
        correct: impostor,
        whyCorrect: `${letters.join(', ')} are in ${parity} positions, but ${impostor} is in an ${parity === 'even' ? 'odd' : 'even'} position.`,
        steps: [
          'Convert each letter to its alphabet position.',
          `${letters.map((l) => `${l} = ${l.charCodeAt(0) - 64}`).join(', ')} are all ${parity} numbers.`,
          `${impostor} = ${impostor.charCodeAt(0) - 64}, which is ${parity === 'even' ? 'odd' : 'even'}, so it stands out.`,
        ],
        wrongs: letters.map((l) => ({
          text: l,
          why: `${l} is at position ${l.charCodeAt(0) - 64}, an ${parity} number, so it belongs with the group.`,
        })),
      };
    }

    return buildQuestion(
      { id: `gen-oo-${difficulty}-${i}`, difficulty, category: 'odd-one-out' },
      draft,
      rng,
    );
  });
}

function factorPair(n: number): string {
  for (let i = 2; i <= Math.sqrt(n); i += 1) {
    if (n % i === 0) return `${i} × ${n / i}`;
  }
  return '1 × ' + n;
}

/* ------------------------------------------------------------------ */
/* Missing numbers                                                     */
/* ------------------------------------------------------------------ */

export function generateMissingNumbers(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`missing-numbers:${difficulty}`);
  return generateMany(count, (i) => {
    let draft: Draft;

    if (difficulty === 'very-easy' || difficulty === 'easy') {
      const rows = [
        [rng.int(1, 6), rng.int(1, 6)],
        [rng.int(1, 6), rng.int(1, 6)],
        [rng.int(1, 6), rng.int(1, 6)],
      ];
      const products = rows.map(([a, b]) => a * b);
      const useSum = difficulty === 'very-easy' && rng.chance(0.4);
      if (useSum) {
        const sums = rows.map(([a, b]) => a + b);
        draft = gridDraft(
          rows.map(([a, b], idx) => [String(a), String(b), idx === 2 ? '?' : String(sums[idx])]),
          sums[2],
          'add the first two numbers',
          rows.map(([a, b]) => `${a} + ${b} = ${a + b}`),
          'In every row, the third number is the sum of the first two.',
        );
      } else {
        draft = gridDraft(
          rows.map(([a, b], idx) => [String(a), String(b), idx === 2 ? '?' : String(products[idx])]),
          products[2],
          'multiply the first two numbers',
          rows.map(([a, b]) => `${a} × ${b} = ${a * b}`),
          'In every row, the third number is the product of the first two.',
        );
      }
    } else if (difficulty === 'medium' || difficulty === 'intermediate') {
      const offset = rng.int(1, 4);
      const rows = [
        [rng.int(2, 6), rng.int(2, 5)],
        [rng.int(2, 6), rng.int(2, 5)],
        [rng.int(2, 6), rng.int(2, 5)],
      ];
      const results = rows.map(([a, b]) => a * b + offset);
      draft = gridDraft(
        rows.map(([a, b], idx) => [String(a), String(b), idx === 2 ? '?' : String(results[idx])]),
        results[2],
        `multiply the first two numbers, then add ${offset}`,
        rows.map(([a, b]) => `${a} × ${b} + ${offset} = ${a * b + offset}`),
        `In every row, the third number is first × second + ${offset}.`,
      );
    } else {
      const rows: number[][] = [];
      const answers: number[] = [];
      const k = rng.int(2, 3);
      while (rows.length < 3) {
        const a = rng.int(2, 7);
        const b = rng.int(2, 7);
        rows.push([a, b, a * b]);
        answers.push(a * b);
      }
      const missingRow = 2;
      draft = {
        prompt: 'Each row follows the same rule. What number replaces the question mark?',
        correct: String(rows[missingRow][0] * rows[missingRow][1]),
        diagram: {
          kind: 'grid',
          rows: rows.map((r, idx) =>
            idx === missingRow ? [String(r[0]), String(r[1]), '?'] : r.map(String),
          ),
          caption: `The third number in each row follows one rule.`,
        },
        whyCorrect: `In each row the third number is first × second: ${rows[missingRow][0]} × ${rows[missingRow][1]} = ${rows[missingRow][0] * rows[missingRow][1]}.`,
        steps: [
          `Check the known rows: ${rows[0][0]} × ${rows[0][1]} = ${rows[0][2]} and ${rows[1][0]} × ${rows[1][1]} = ${rows[1][2]}.`,
          `The rule is third = first × second.`,
          `${rows[missingRow][0]} × ${rows[missingRow][1]} = ${rows[missingRow][0] * rows[missingRow][1]}.`,
        ],
        wrongs: [
          {
            text: String(rows[missingRow][0] + rows[missingRow][1]),
            why: `This adds the two numbers. The rows use multiplication, not addition.`,
          },
          {
            text: String(rows[missingRow][0] * rows[missingRow][1] + 1),
            why: `This is one too high. The rule is a plain product.`,
          },
          {
            text: String(rows[missingRow][0] * rows[missingRow][1] - 1),
            why: `This is one too low. Both known rows confirm a plain product.`,
          },
        ],
      };
    }

    return buildQuestion(
      { id: `gen-mn-${difficulty}-${i}`, difficulty, category: 'missing-numbers' },
      draft,
      rng,
    );
  });
}

function gridDraft(
  rows: string[][],
  answer: number,
  ruleText: string,
  examples: string[],
  whyCorrect: string,
): Draft {
  return {
    prompt: 'Each row follows the same rule. What number replaces the question mark?',
    correct: String(answer),
    diagram: { kind: 'grid', rows, caption: 'Find the rule shared by every row.' },
    whyCorrect,
    steps: [
      `Test the known rows: ${examples[0]} and ${examples[1]}.`,
      `The rule is: ${ruleText}.`,
      `${examples[2]}, so the missing number is ${answer}.`,
    ],
    wrongs: [
      {
        text: String(answer + 1),
        why: `This is one too high. ${examples[2]} gives ${answer}.`,
      },
      {
        text: String(answer - 1),
        why: `This is one too low. ${examples[2]} gives ${answer}.`,
      },
      {
        text: String(answer + 10),
        why: `This does not follow the row rule (${ruleText}).`,
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Pattern recognition                                                 */
/* ------------------------------------------------------------------ */

const SHAPE_NAME: Record<ShapeSpec['kind'], string> = {
  circle: 'Circle',
  square: 'Square',
  triangle: 'Triangle',
  pentagon: 'Pentagon',
  hexagon: 'Hexagon',
  diamond: 'Diamond',
  star: 'Star',
};

const COLORS: Array<{ hex: string; name: string }> = [
  { hex: '#FFB52E', name: 'Amber' },
  { hex: '#FF8C42', name: 'Orange' },
  { hex: '#3B82F6', name: 'Blue' },
  { hex: '#10B981', name: 'Green' },
  { hex: '#8B5CF6', name: 'Violet' },
];

function shapeCycleDraft(
  cycle: ShapeSpec[],
  visibleCount: number,
  options: string[],
  rng: Rng,
): Draft | null {
  const shapes: ShapeSpec[] = [];
  for (let i = 0; i < visibleCount; i += 1) shapes.push(cycle[i % cycle.length]);
  const next = cycle[visibleCount % cycle.length];
  const describe = (shape: ShapeSpec) =>
    shape.color
      ? `${COLORS.find((c) => c.hex === shape.color)?.name ?? 'Coloured'} ${SHAPE_NAME[shape.kind]}`
      : SHAPE_NAME[shape.kind];
  const correct = describe(next);
  const wrongOptions = options.filter((o) => o !== correct);
  if (wrongOptions.length < 2) return null;
  const cycleText = cycle.map(describe).join(' → ');
  return {
    prompt: 'Which shape comes next in the pattern?',
    correct,
    diagram: { kind: 'shapes', shapes, ask: true },
    whyCorrect: `The pattern repeats: ${cycleText}. After ${describe(shapes[shapes.length - 1])}, the next shape is ${correct}.`,
    steps: [
      `Read the pattern in order: ${shapes.map(describe).join(', ')}.`,
      `The block "${cycleText}" repeats from the start.`,
      `The next position in the block is ${correct}.`,
    ],
    wrongs: wrongOptions.slice(0, 3).map((option) => ({
      text: option,
      why: `${option} does not come next in the repeating block "${cycleText}".`,
    })),
  };
}

export function generatePatternRecognition(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`pattern-recognition:${difficulty}`);

  return generateMany(count, (i) => {
    let draft: Draft | null = null;

    if (difficulty === 'very-easy' || difficulty === 'easy' || difficulty === 'medium') {
      const cycleLength = difficulty === 'very-easy' ? 2 : 3;
      const shapeKinds = rng.sample(
        ['circle', 'square', 'triangle', 'diamond', 'star'],
        cycleLength,
      ) as ShapeSpec['kind'][];
      const useColor = difficulty === 'medium' || rng.chance(0.3);
      const color = COLORS[rng.int(0, COLORS.length - 1)].hex;
      const cycle = shapeKinds.map((kind) => ({ kind, color: useColor ? color : undefined }));
      const visible = rng.int(5, 7);
      const allNames = (['circle', 'square', 'triangle', 'diamond', 'star'] as const).map(
        (kind) => (useColor ? `${COLORS.find((c) => c.hex === color)?.name} ${SHAPE_NAME[kind]}` : SHAPE_NAME[kind]),
      );
      const currentName = useColor
        ? `${COLORS.find((c) => c.hex === color)?.name} ${SHAPE_NAME[cycle[visible % cycle.length].kind]}`
        : SHAPE_NAME[cycle[visible % cycle.length].kind];
      const options = rng
        .shuffle(
          allNames
            .filter((name) => name !== currentName)
            .slice(0, 3)
            .concat(currentName),
        );
      draft = shapeCycleDraft(cycle, visible, options, rng);

      if (difficulty !== 'very-easy' && draft) {
        // For easy/medium occasionally switch to a letter or number pattern.
        const useNumeric = rng.chance(0.45);
        if (useNumeric) {
          const step = rng.int(2, 5);
          const start = rng.int(1, 9);
          const terms = [start, start + step, start + 2 * step, start + 3 * step];
          const next = start + 4 * step;
          const nums = [...terms.map(String), '?'];
          draft = {
            prompt: 'What comes next in the pattern?',
            correct: String(next),
            diagram: { kind: 'series', items: nums },
            whyCorrect: `The pattern adds ${step} each time: ${terms[3]} + ${step} = ${next}.`,
            steps: [
              `The gap between terms is ${step}.`,
              `Apply the same step once more: ${terms[3]} + ${step} = ${next}.`,
            ],
            wrongs: [
              {
                text: String(next + step),
                why: `This adds ${step} twice. The next term is one step away.`,
              },
              {
                text: String(next - 1),
                why: `This is one short of ${terms[3]} + ${step}.`,
              },
              {
                text: String(terms[3] * 2),
                why: `Doubling is not the rule; the pattern adds ${step}.`,
              },
            ],
          };
        }
      }
    } else {
      // Harder patterns: alternating rules or interleaved letter series.
      if (rng.chance(0.5)) {
        const a = rng.int(2, 4);
        const b = rng.int(2, 6);
        const start = rng.int(3, 12);
        const terms = [start];
        for (let j = 0; j < 4; j += 1) {
          terms.push(j % 2 === 0 ? terms[terms.length - 1] * a - 1 : terms[terms.length - 1] + b);
        }
        const next = terms[terms.length - 1] * a - 1;
        draft = {
          prompt: 'Find the next term in the pattern.',
          correct: String(next),
          diagram: { kind: 'series', items: [...terms.map(String), '?'] },
          whyCorrect: `The operations alternate "×${a} − 1" and "+${b}". The last was +${b}, so now ×${a} − 1: ${terms[terms.length - 1]} × ${a} − 1 = ${next}.`,
          steps: [
            `Check the changes: ×${a} − 1, then +${b}, repeating.`,
            'The two-step pattern repeats exactly.',
            `${terms[terms.length - 1]} × ${a} − 1 = ${next}.`,
          ],
          wrongs: [
            {
              text: String(terms[terms.length - 1] + b),
              why: `This repeats "+${b}" instead of switching to "×${a} − 1".`,
            },
            {
              text: String(terms[terms.length - 1] * a),
              why: `This forgets the "− 1" part of the rule.`,
            },
            {
              text: String(next + 1),
              why: `This is one too high; remember to subtract 1 after multiplying.`,
            },
          ],
        };
      } else {
        const oddStart = rng.int(1, 6);
        const evenStart = rng.int(18, 24);
        const odds = [oddStart, oddStart + 2, oddStart + 4];
        const evens = [evenStart, evenStart - 2, evenStart - 4];
        const letters: string[] = [];
        for (let j = 0; j < 3; j += 1) letters.push(letterAt(odds[j]), letterAt(evens[j]));
        const next = odds[2] + 2;
        draft = {
          prompt: 'Which letter continues the pattern?',
          correct: letterAt(next),
          diagram: { kind: 'series', items: [...letters, '?'] },
          whyCorrect: `Odd places step forward by 2 (${odds.map(letterAt).join(', ')}); the next place continues that: ${letterAt(odds[2])} + 2 = ${letterAt(next)}.`,
          steps: [
            `Split odd and even positions: odd ${odds.map(letterAt).join(', ')}; even ${evens.map(letterAt).join(', ')}.`,
            'The next position is odd, so it follows the +2 series.',
            `${letterAt(odds[2])} + 2 = ${letterAt(next)}.`,
          ],
          wrongs: [
            {
              text: letterAt(evens[2] - 2),
              why: `This continues the even-position series, but the next place is odd.`,
            },
            {
              text: letterAt(next + 2),
              why: `This skips a step in the odd-position series.`,
            },
            {
              text: letterAt(next - 2),
              why: `This repeats the previous odd-position letter.`,
            },
          ],
        };
      }
    }

    if (!draft) return null;
    return buildQuestion(
      { id: `gen-pr-${difficulty}-${i}`, difficulty, category: 'pattern-recognition' },
      draft,
      rng,
    );
  });
}
