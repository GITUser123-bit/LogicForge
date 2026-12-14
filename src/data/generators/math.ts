import type { Difficulty, Question } from '../../types';
import { Rng } from '../../lib/random';
import { buildQuestion, generateMany, type Draft } from '../factory';

const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

function discountDraft(rng: Rng): Draft {
  const base = rng.pick([200, 300, 400, 500, 800, 1000, 1200]);
  const pct = rng.pick([10, 20, 25, 40, 50]);
  const discount = (base * pct) / 100;
  const sale = base - discount;
  return {
    prompt: `A jacket costs ${money(base)}. It is on sale with ${pct}% off. What is the sale price?`,
    correct: money(sale),
    whyCorrect: `The discount is ${pct}% of ${money(base)} = ${money(discount)}, so the price is ${money(base)} − ${money(discount)} = ${money(sale)}.`,
    steps: [
      `Find the discount: ${pct}% of ${money(base)} = ${money(discount)}.`,
      `Subtract it from the original price: ${money(base)} − ${money(discount)}.`,
      `The sale price is ${money(sale)}.`,
    ],
    wrongs: [
      {
        text: money(base - pct),
        why: `This subtracts ${pct} dollars, but the discount is ${pct}% of the price, which is ${money(discount)}.`,
      },
      {
        text: money(discount),
        why: `This is the discount amount, not the final price.`,
      },
      {
        text: money(base + discount),
        why: `This adds the discount instead of subtracting it.`,
      },
    ],
  };
}

function averageDraft(difficulty: Difficulty, rng: Rng): Draft {
  const size = difficulty === 'very-easy' ? 3 : 4;
  const avg = rng.int(8, 30);
  const values: number[] = [];
  let sum = 0;
  for (let i = 0; i < size - 1; i += 1) {
    const value = rng.int(avg - 8, avg + 8);
    values.push(value);
    sum += value;
  }
  const missing = avg * size - sum;
  if (missing <= 0) return averageDraft(difficulty, rng);
  const list = values.join(', ');
  return {
    prompt: `The average of ${size} numbers is ${avg}. ${size - 1} of them are ${list}. What is the last number?`,
    correct: String(missing),
    whyCorrect: `The total must be ${size} × ${avg} = ${avg * size}. The known numbers add to ${sum}, so the last number is ${avg * size} − ${sum} = ${missing}.`,
    steps: [
      `Total of all numbers = average × count = ${avg} × ${size} = ${avg * size}.`,
      `Sum the known numbers: ${list} = ${sum}.`,
      `Last number = ${avg * size} − ${sum} = ${missing}.`,
    ],
    wrongs: [
      {
        text: String(avg),
        why: `The average is ${avg}, but the missing number need not equal the average.`,
      },
      {
        text: String(missing + size),
        why: `This does not make the total ${avg * size}. Check ${avg * size} − ${sum}.`,
      },
      {
        text: String(missing - 1),
        why: `This is one too low; the total would then be ${avg * size - 1}.`,
      },
    ],
  };
}

function ratioDraft(rng: Rng): Draft {
  const [a, b] = rng.pick([
    [3, 4],
    [2, 5],
    [5, 7],
    [3, 8],
    [4, 9],
    [6, 7],
  ]);
  const factor = rng.int(2, 8);
  const boys = a * factor;
  const girls = b * factor;
  return {
    prompt: `The ratio of boys to girls in a class is ${a} : ${b}. If there are ${girls} girls, how many boys are there?`,
    correct: String(boys),
    whyCorrect: `Each ratio part is ${factor} students (${girls} ÷ ${b} = ${factor}). The boys have ${a} parts, so ${a} × ${factor} = ${boys}.`,
    steps: [
      `Find one ratio part: ${girls} girls ÷ ${b} parts = ${factor} per part.`,
      `The boys take ${a} parts.`,
      `${a} × ${factor} = ${boys} boys.`,
    ],
    wrongs: [
      {
        text: String(girls - a),
        why: `Subtracting does not use the ratio. Each part is ${factor}, and boys have ${a} parts.`,
      },
      { text: String(girls + a), why: `The ratio does not add a fixed number; it uses ${factor} per part.` },
      { text: String(a), why: `This is just the ratio number, not the actual count.` },
    ],
  };
}

function speedDraft(rng: Rng): Draft {
  const speed = rng.pick([40, 50, 60, 80, 90, 100]);
  const hours = rng.pick([2, 3, 4, 5, 6]);
  const distance = speed * hours;
  return {
    prompt: `A train travels at a steady ${speed} km/h for ${hours} hours. How far does it travel?`,
    correct: `${distance} km`,
    whyCorrect: `Distance = speed × time = ${speed} × ${hours} = ${distance} km.`,
    steps: [
      `Use distance = speed × time.`,
      `Substitute the values: ${speed} × ${hours}.`,
      `The distance is ${distance} km.`,
    ],
    wrongs: [
      { text: `${speed + hours} km`, why: `This adds speed and time. They must be multiplied.` },
      { text: `${speed} km`, why: `This is the distance covered in one hour, not ${hours} hours.` },
      { text: `${hours} km`, why: `This uses the number of hours instead of multiplying by the speed.` },
    ],
  };
}

function workDraft(rng: Rng): Draft {
  const [x, y, answer] = rng.pick([
    [12, 6, 4],
    [20, 30, 12],
    [10, 15, 6],
    [8, 24, 6],
    [9, 18, 6],
    [15, 10, 6],
    [4, 12, 3],
  ]);
  return {
    prompt: `Worker A can finish a job in ${x} days. Worker B can finish it in ${y} days. Working together at the same rates, how many days do they need?`,
    correct: `${answer} days`,
    whyCorrect: `Together they finish 1/${x} + 1/${y} of the job per day. That rate completes the job in ${answer} days.`,
    steps: [
      `A's rate is 1/${x} of the job per day; B's rate is 1/${y}.`,
      `Combined rate = 1/${x} + 1/${y} = ${(x + y)}/${x * y}.`,
      `Time = 1 ÷ combined rate = ${x * y}/${x + y} = ${answer} days.`,
    ],
    wrongs: [
      {
        text: `${x + y} days`,
        why: `Adding the days is wrong. Two workers together take less time than either alone.`,
      },
      {
        text: `${Math.abs(x - y)} days`,
        why: `Subtracting days does not combine work rates.`,
      },
      {
        text: `${Math.round((x + y) / 2)} days`,
        why: `The average of the two times is not the combined time. Use the rate formula.`,
      },
    ],
  };
}

function profitDraft(rng: Rng): Draft {
  const [cost, sell] = rng.pick([
    [400, 500],
    [500, 600],
    [250, 300],
    [800, 1000],
    [1200, 1500],
    [200, 260],
  ]);
  const profit = sell - cost;
  const pct = Math.round((profit / cost) * 100);
  return {
    prompt: `A shopkeeper buys an item for ${money(cost)} and sells it for ${money(sell)}. What is the profit percentage?`,
    correct: `${pct}%`,
    whyCorrect: `Profit = ${money(sell)} − ${money(cost)} = ${money(profit)}. Profit % = ${money(profit)} ÷ ${money(cost)} × 100 = ${pct}%.`,
    steps: [
      `Profit = selling price − cost price = ${money(profit)}.`,
      `Profit percentage is always compared to the cost price.`,
      `${money(profit)} ÷ ${money(cost)} × 100 = ${pct}%.`,
    ],
    wrongs: [
      {
        text: `${Math.round((profit / sell) * 100)}%`,
        why: `This compares profit with the selling price. Profit % uses the cost price.`,
      },
      {
        text: `${Math.round(pct / 2)}%`,
        why: `The profit is ${money(profit)}, which is ${pct}% of ${money(cost)}, not half of that.`,
      },
      {
        text: `${pct + 10}%`,
        why: `Recalculate: ${money(profit)} ÷ ${money(cost)} = ${(profit / cost).toFixed(2)}.`,
      },
    ],
  };
}

function ageDraft(rng: Rng): Draft {
  const [times, years, laterTimes, son] = rng.pick([
    [3, 12, 2, 12],
    [5, 8, 3, 8],
    [4, 18, 2, 9],
  ]);
  const father = times * son;
  return {
    prompt: `A father is ${times} times as old as his son. In ${years} years, he will be ${laterTimes} times as old as his son. How old is the son now?`,
    correct: `${son} years`,
    whyCorrect: `Let the son be x. Then ${times}x + ${years} = ${laterTimes}(x + ${years}). Solving gives x = ${son}.`,
    steps: [
      `Let the son's age be x. The father is ${times}x.`,
      `In ${years} years: ${times}x + ${years} = ${laterTimes}(x + ${years}).`,
      `Simplify: ${times}x + ${years} = ${laterTimes}x + ${laterTimes * years}, so x = ${son}.`,
      `Check: father ${father}, son ${son}; in ${years} years ${father + years} = ${laterTimes} × ${son + years}.`,
    ],
    wrongs: [
      {
        text: `${son + years} years`,
        why: `This is the son's age after ${years} years, not his age now.`,
      },
      {
        text: `${father} years`,
        why: `${father} is the father's current age, not the son's.`,
      },
      {
        text: `${son * 2} years`,
        why: `Check the equation: ${times}x + ${years} = ${laterTimes}(x + ${years}) gives x = ${son}.`,
      },
    ],
  };
}

function successiveDraft(rng: Rng): Draft {
  const base = rng.pick([400, 500, 800, 1000, 2000]);
  const d1 = rng.pick([10, 20, 25]);
  const d2 = rng.pick([10, 20, 25]);
  const price1 = base * (1 - d1 / 100);
  const final = price1 * (1 - d2 / 100);
  return {
    prompt: `A store applies two successive discounts: ${d1}% off, then another ${d2}% off the reduced price. What is the final price of an item marked at ${money(base)}?`,
    correct: money(final),
    whyCorrect: `After the first discount the price is ${money(price1)}. The second discount applies to that: ${money(price1)} × ${(1 - d2 / 100).toFixed(2)} = ${money(final)}.`,
    steps: [
      `First discount: ${money(base)} × ${(1 - d1 / 100).toFixed(2)} = ${money(price1)}.`,
      `Second discount applies to ${money(price1)}, not to ${money(base)}.`,
      `${money(price1)} × ${(1 - d2 / 100).toFixed(2)} = ${money(final)}.`,
    ],
    wrongs: [
      {
        text: money(base * (1 - (d1 + d2) / 100)),
        why: `The discounts are applied one after the other, not added together (${d1}% + ${d2}% would be ${d1 + d2}%).`,
      },
      {
        text: money(base - d1 - d2),
        why: `This subtracts the percentage numbers as dollars, not percentages of the price.`,
      },
      {
        text: money(price1),
        why: `This is the price after only the first discount; the second discount still applies.`,
      },
    ],
  };
}

const TEMPLATES: Record<Difficulty, Array<(rng: Rng) => Draft>> = {
  'very-easy': [
    discountDraft,
    (rng) => averageDraft('very-easy', rng),
    speedDraft,
  ],
  easy: [discountDraft, (rng) => averageDraft('easy', rng), speedDraft],
  medium: [ratioDraft, workDraft, profitDraft, discountDraft],
  intermediate: [ageDraft, successiveDraft, (rng) => averageDraft('intermediate', rng), ratioDraft],
  hard: [ageDraft, successiveDraft, workDraft, profitDraft],
  extreme: [successiveDraft, ageDraft, workDraft, profitDraft],
};

export function generateMathematicalReasoning(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`mathematical-reasoning:${difficulty}`);
  const templates = TEMPLATES[difficulty];

  return generateMany(count, (i) => {
    const template = templates[i % templates.length];
    const draft = template(rng);
    return buildQuestion(
      { id: `gen-mr-${difficulty}-${i}`, difficulty, category: 'mathematical-reasoning' },
      draft,
      rng,
    );
  });
}
