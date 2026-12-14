import type { Difficulty, Question } from '../../types';
import { Rng } from '../../lib/random';
import { buildQuestion, generateMany, letterAt, type Draft } from '../factory';

/* ------------------------------------------------------------------ */
/* Coding and decoding                                                 */
/* ------------------------------------------------------------------ */

const WORDS3 = [
  'CAT', 'DOG', 'SUN', 'PEN', 'BAT', 'CUP', 'FAN', 'LOG', 'HAT', 'RAT',
  'BAG', 'MAP', 'KEY', 'JAM', 'WEB', 'BOX', 'TAP', 'GUM', 'OWL', 'EGG',
  'FOX', 'VAN', 'BED', 'MUD', 'KID', 'JAR', 'PIG', 'COT',
];
const WORDS4 = ['MOON', 'STAR', 'LAMP', 'GOLD', 'KING', 'LION', 'FISH', 'BIRD', 'DOOR', 'HAND', 'TREE', 'BOOK', 'CAKE', 'WIND', 'RAIN', 'SHIP', 'GATE', 'ROSE'];

const pos = (letter: string) => letter.charCodeAt(0) - 64;
const encodeWord = (word: string, shift: number) =>
  word.split('').map((ch) => letterAt(pos(ch) + shift)).join('');
const decodeWord = (word: string, shift: number) =>
  word.split('').map((ch) => letterAt(pos(ch) - shift)).join('');

export function generateCoding(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`coding-decoding:${difficulty}`);
  const easy = difficulty === 'very-easy' || difficulty === 'easy';
  const bank = easy ? WORDS3 : WORDS4;

  return generateMany(count, (i) => {
    const useNumbers = difficulty === 'medium' || difficulty === 'hard' || difficulty === 'extreme';
    const numericMode = useNumbers && rng.chance(0.35);
    const [source, target] = rng.sample(bank, 2);
    const shift = difficulty === 'very-easy' ? 1 : rng.int(1, difficulty === 'extreme' ? 5 : 3);

    if (numericMode) {
      const numberCode = (word: string) => word.split('').map((ch) => pos(ch)).join('-');
      const correct = numberCode(target);
      const candidates = rng
        .sample(bank.filter((w) => w !== target && w.length === target.length), 3)
        .map((w) => numberCode(w))
        .filter((code) => code !== correct);
      if (candidates.length < 3) return null;
      return buildQuestion(
        { id: `gen-cd-${difficulty}-${i}`, difficulty, category: 'coding-decoding' },
        {
          prompt: `If ${source} is written as ${numberCode(source)}, how is ${target} written?`,
          correct,
          whyCorrect: `Each letter is replaced by its alphabet position: ${target.split('').map((ch) => `${ch} = ${pos(ch)}`).join(', ')}.`,
          steps: [
            `Use the alphabet position of each letter (A = 1, B = 2, …).`,
            `${source} becomes ${numberCode(source)}, which matches the rule.`,
            `${target.split('').map((ch) => `${ch} → ${pos(ch)}`).join(', ')} gives ${correct}.`,
          ],
          wrongs: candidates.slice(0, 3).map((code) => ({
            text: code,
            why: `${code} is the number code of a different word. Convert ${target} letter by letter in order.`,
          })),
        },
        rng,
      );
    }

    if (difficulty === 'extreme' && rng.chance(0.5)) {
      // Decode direction: find which word the code stands for.
      const coded = encodeWord(target, shift);
      const correct = target;
      const wrongs = rng
        .sample(bank.filter((w) => w !== target && w.length === target.length), 3)
        .map((w) => ({
          text: w,
          why: `"${w}" would not decode to ${coded}. Shift each code letter back by ${shift}.`,
        }));
      return buildQuestion(
        { id: `gen-cd-${difficulty}-${i}`, difficulty, category: 'coding-decoding' },
        {
          prompt: `If ${source} is coded as ${encodeWord(source, shift)}, what does ${coded} mean?`,
          correct,
          whyCorrect: `The code shifts each letter forward ${shift}. To decode, shift back ${shift}: ${coded} → ${target}.`,
          steps: [
            `Compare ${source} and ${encodeWord(source, shift)}: each letter is ${shift} place${shift > 1 ? 's' : ''} ahead.`,
            `Reverse the rule on ${coded} by moving back ${shift} place${shift > 1 ? 's' : ''}.`,
            `${coded.split('').map((ch) => `${ch} → ${letterAt(pos(ch) - shift)}`).join(', ')} gives ${correct}.`,
          ],
          wrongs: wrongs.map((w) => ({
            text: w.text,
            why: w.why,
          })),
        },
        rng,
      );
    }

    const correct = encodeWord(target, shift);
    const wrongMap = new Map<string, string>();
    const addWrong = (candidate: string, why: string) => {
      if (candidate !== correct && !wrongMap.has(candidate)) wrongMap.set(candidate, why);
    };
    addWrong(encodeWord(target, shift + 1), `This shifts each letter by ${shift + 1}. The example shows a shift of ${shift}.`);
    addWrong(encodeWord(target, shift - 1), `This shifts each letter by ${shift - 1}. The code uses a shift of ${shift}.`);
    addWrong(encodeWord(target, shift + 2), `This applies a shift of ${shift + 2}, which is too large.`);
    addWrong(encodeWord(target, 26 - shift), `This mirrors the alphabet instead of shifting forward by ${shift}.`);
    if (wrongMap.size < 3) return null;

    return buildQuestion(
      { id: `gen-cd-${difficulty}-${i}`, difficulty, category: 'coding-decoding' },
      {
        prompt: `If ${source} is written as ${encodeWord(source, shift)}, how is ${target} written?`,
        correct,
        whyCorrect: `Each letter moves forward ${shift} place${shift > 1 ? 's' : ''}. Applying this to ${target} gives ${correct}.`,
        steps: [
          `Compare ${source} with ${encodeWord(source, shift)}: ${source.split('').map((ch) => ch).join('')} → ${encodeWord(source, shift).split('').join('')}.`,
          `Each letter is shifted ${shift} place${shift > 1 ? 's' : ''} forward in the alphabet.`,
          `${target} → ${target.split('').map((ch) => `${ch} becomes ${letterAt(pos(ch) + shift)}`).join(', ')} = ${correct}.`,
        ],
        wrongs: Array.from(wrongMap.entries()).slice(0, 3).map(([text, why]) => ({ text, why })),
      },
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Analogies                                                           */
/* ------------------------------------------------------------------ */

interface RelationGroup {
  id: string;
  label: string;
  pairs: Array<[string, string]>;
}

const RELATION_GROUPS: RelationGroup[] = [
  {
    id: 'young',
    label: 'animal and its young',
    pairs: [['Dog', 'Puppy'], ['Cat', 'Kitten'], ['Cow', 'Calf'], ['Sheep', 'Lamb'], ['Hen', 'Chick'], ['Horse', 'Foal']],
  },
  {
    id: 'homes',
    label: 'animal and its home',
    pairs: [['Bee', 'Hive'], ['Bird', 'Nest'], ['Spider', 'Web'], ['Rabbit', 'Burrow'], ['Horse', 'Stable'], ['Fox', 'Den']],
  },
  {
    id: 'tools',
    label: 'tool and its user',
    pairs: [['Brush', 'Painter'], ['Needle', 'Tailor'], ['Scalpel', 'Surgeon'], ['Chisel', 'Carpenter'], ['Pen', 'Writer'], ['Sword', 'Soldier']],
  },
  {
    id: 'places',
    label: 'object and its place',
    pairs: [['Medicine', 'Pharmacy'], ['Book', 'Library'], ['Money', 'Bank'], ['Painting', 'Gallery'], ['Grain', 'Granary'], ['Aircraft', 'Hangar']],
  },
  {
    id: 'whole',
    label: 'part and whole',
    pairs: [['Wheel', 'Car'], ['Leaf', 'Tree'], ['Page', 'Book'], ['Petal', 'Flower'], ['Handle', 'Door'], ['Screen', 'Phone']],
  },
  {
    id: 'cause',
    label: 'cause and effect',
    pairs: [['Rain', 'Flood'], ['Fire', 'Smoke'], ['Study', 'Knowledge'], ['Practice', 'Skill'], ['Exercise', 'Strength'], ['Friction', 'Heat']],
  },
  {
    id: 'gender',
    label: 'male and female',
    pairs: [['King', 'Queen'], ['Actor', 'Actress'], ['Rooster', 'Hen'], ['Stallion', 'Mare'], ['Waiter', 'Waitress'], ['Peacock', 'Peahen']],
  },
  {
    id: 'groups',
    label: 'animal and its group',
    pairs: [['Fish', 'Shoal'], ['Sheep', 'Flock'], ['Cattle', 'Herd'], ['Bees', 'Swarm'], ['Wolves', 'Pack'], ['Lions', 'Pride']],
  },
];

const GROUP_FOR_DIFFICULTY: Record<Difficulty, string[]> = {
  'very-easy': ['young', 'homes'],
  easy: ['homes', 'young', 'tools'],
  medium: ['tools', 'places', 'whole'],
  intermediate: ['whole', 'cause', 'gender'],
  hard: ['cause', 'gender', 'groups'],
  extreme: ['groups', 'gender', 'places'],
};

export function generateAnalogies(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`analogies:${difficulty}`);
  const useNumeric = difficulty === 'hard' || difficulty === 'extreme';

  return generateMany(count, (i) => {
    if (useNumeric && rng.chance(0.4)) {
      const mode = rng.pick(['square', 'cube', 'plusOne']);
      const a = rng.int(2, 6);
      if (mode === 'square') {
        const b = rng.int(3, 8);
        const correct = b * b;
        const wrongs = [
          { text: String(b * 2), why: `${b * 2} doubles ${b}. The relation is "${a} to ${a * a}", which squares the first number.` },
          { text: String(correct + 1), why: `This is one too high. ${b}² = ${correct}.` },
          { text: String(correct - b), why: `This is ${b} too low. The square of ${b} is ${correct}.` },
        ];
        return buildQuestion(
          { id: `gen-an-${difficulty}-${i}`, difficulty, category: 'analogies' },
          {
            prompt: `${a} : ${a * a} :: ${b} : ?`,
            correct: String(correct),
            whyCorrect: `The first number is squared: ${a}² = ${a * a}. So ${b}² = ${correct}.`,
            steps: [
              `Find the relation in the first pair: ${a} → ${a * a} is squaring.`,
              `Apply the same rule to the second pair.`,
              `${b}² = ${correct}.`,
            ],
            wrongs,
          },
          rng,
        );
      }
      if (mode === 'cube') {
        const b = rng.int(2, 5);
        const correct = b ** 3;
        return buildQuestion(
          { id: `gen-an-${difficulty}-${i}`, difficulty, category: 'analogies' },
          {
            prompt: `${a} : ${a ** 3} :: ${b} : ?`,
            correct: String(correct),
            whyCorrect: `The first number is cubed: ${a}³ = ${a ** 3}. So ${b}³ = ${correct}.`,
            steps: [
              `Find the relation: ${a} → ${a ** 3} is cubing.`,
              `Apply it to ${b}.`,
              `${b}³ = ${b} × ${b} × ${b} = ${correct}.`,
            ],
            wrongs: [
              { text: String(b * b), why: `This squares ${b}, but the first pair uses cubes.` },
              { text: String(correct + 1), why: `This is one too high. ${b}³ = ${correct}.` },
              { text: String(b * 3), why: `This multiplies by 3 instead of cubing.` },
            ],
          },
          rng,
        );
      }
      const b = rng.int(3, 8);
      const correct = b * b + 1;
      return buildQuestion(
        { id: `gen-an-${difficulty}-${i}`, difficulty, category: 'analogies' },
        {
          prompt: `${a} : ${a * a + 1} :: ${b} : ?`,
          correct: String(correct),
          whyCorrect: `The rule is "square, then add 1": ${a}² + 1 = ${a * a + 1}. So ${b}² + 1 = ${correct}.`,
          steps: [
            `Check the rule: ${a}² + 1 = ${a * a + 1}.`,
            `Apply it to ${b}.`,
            `${b}² + 1 = ${correct}.`,
          ],
          wrongs: [
            { text: String(b * b), why: `This squares ${b} but forgets to add 1.` },
            { text: String(b * b + 2), why: `This adds 2, but the rule adds exactly 1.` },
            { text: String(b * b + b), why: `This adds ${b} instead of 1.` },
          ],
        },
        rng,
      );
    }

    const allowedGroups = RELATION_GROUPS.filter((g) => GROUP_FOR_DIFFICULTY[difficulty].includes(g.id));
    const group = rng.pick(allowedGroups);
    const [first, second] = rng.sample(group.pairs, 2);
    const correct = second[1];
    const otherPairs = RELATION_GROUPS.filter((g) => g.id !== group.id);
    const wrongs = rng
      .sample(otherPairs, 3)
      .map((g) => {
        const pair = rng.pick(g.pairs);
        return {
          text: pair[1],
          why: `${pair[1]} is part of a "${g.label}" pair (${pair[0]} : ${pair[1]}). It does not fit the "${group.label}" relation.`,
        };
      })
      .filter((w) => w.text !== correct);

    const correctText = `${first[0]} is to ${first[1]} as ${second[0]} is to ___?`;
    const finalWrongs = wrongs.filter((w, idx, arr) => arr.findIndex((x) => x.text === w.text) === idx);
    if (finalWrongs.length < 2) return null;

    return buildQuestion(
      { id: `gen-an-${difficulty}-${i}`, difficulty, category: 'analogies' },
      {
        prompt: correctText,
        correct,
        whyCorrect: `The pair shows ${group.label}: ${first[0]} → ${first[1]}. Using the same relation, ${second[0]} → ${correct}.`,
        steps: [
          `Identify the link in "${first[0]} : ${first[1]}" — ${group.label}.`,
          `Apply the same link to "${second[0]}".`,
          `The matching word is ${correct}.`,
        ],
        wrongs: finalWrongs.slice(0, 3),
      },
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Direction and distance                                              */
/* ------------------------------------------------------------------ */

const PEOPLE = ['Ravi', 'Meera', 'Arjun', 'Priya', 'Karan', 'Sara', 'Vikram', 'Neha', 'Rohan', 'Tara', 'Amit', 'Isha'];

const DIRS = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'] as const;

function directionName(dx: number, dy: number): string {
  if (dx === 0 && dy > 0) return 'North';
  if (dx === 0 && dy < 0) return 'South';
  if (dy === 0 && dx > 0) return 'East';
  if (dy === 0 && dx < 0) return 'West';
  if (dx > 0 && dy > 0) return 'North-East';
  if (dx > 0 && dy < 0) return 'South-East';
  if (dx < 0 && dy > 0) return 'North-West';
  return 'South-West';
}

export function generateDirection(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`direction-distance:${difficulty}`);
  const easy = difficulty === 'very-easy' || difficulty === 'easy';

  return generateMany(count, (i) => {
    const name = rng.pick(PEOPLE);

    if (easy) {
      const a = rng.int(3, 12);
      const b = rng.int(2, 9);
      if (rng.chance(0.5)) {
        // Walk north, right, then the same distance south: final position is b east.
        return buildQuestion(
          { id: `gen-dd-${difficulty}-${i}`, difficulty, category: 'direction-distance' },
          {
            prompt: `${name} walks ${a} m north, turns right and walks ${b} m, then turns right and walks ${a} m. How far is ${name} from the starting point?`,
            correct: `${b} m`,
            whyCorrect: `The two northward and southward walks cancel. ${name} ends ${b} m east of the start.`,
            steps: [
              `Start at the origin. North ${a} m puts ${name} at (0, ${a}).`,
              `Right turn faces east: ${b} m east gives (${b}, ${a}).`,
              `Right turn faces south: ${a} m south gives (${b}, 0).`,
              `The final point is ${b} m east of the start, so the distance is ${b} m.`,
            ],
            wrongs: [
              { text: `${a} m`, why: `The ${a} m north and ${a} m south cancel. Only the ${b} m east remains.` },
              { text: `${a + b} m`, why: `This adds the northward walk, but it is cancelled by the southward walk.` },
              { text: `${Math.abs(a - b)} m`, why: `The two ${a} m legs cancel completely, leaving only ${b} m.` },
            ],
          },
          rng,
        );
      }
      // East then north: use a 3-4-5 triple for a clean distance.
      const [x, y, d] = rng.pick([
        [3, 4, 5],
        [6, 8, 10],
        [9, 12, 15],
        [8, 6, 10],
      ]);
      return buildQuestion(
        { id: `gen-dd-${difficulty}-${i}`, difficulty, category: 'direction-distance' },
        {
          prompt: `${name} walks ${x} km east, then turns left and walks ${y} km. How far is ${name} from the starting point?`,
          correct: `${d} km`,
          whyCorrect: `The east and north walks form a right triangle: √(${x}² + ${y}²) = √${x * x + y * y} = ${d} km.`,
          steps: [
            `East ${x} km then north ${y} km makes a right-angle triangle.`,
            `Use Pythagoras: distance = √(${x}² + ${y}²) = √${x * x + y * y}.`,
            `√${x * x + y * y} = ${d}, so ${name} is ${d} km from the start.`,
          ],
          wrongs: [
            { text: `${x + y} km`, why: `This adds the two legs. The straight-line distance is the hypotenuse: ${d} km.` },
            { text: `${Math.abs(x - y)} km`, why: `This subtracts the legs. The path turns 90°, so Pythagoras applies.` },
            { text: `${x * y} km`, why: `The distance is √(${x}² + ${y}²), not ${x} × ${y}.` },
          ],
        },
        rng,
      );
    }

    // Harder: a multi-turn walk, ask for the final direction.
    let x = 0;
    let y = 0;
    let heading = 0; // 0 N, 1 E, 2 S, 3 W
    const vectors = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ];
    const moves: string[] = [];
    const segments = rng.int(3, difficulty === 'extreme' ? 5 : 4);
    for (let s = 0; s < segments; s += 1) {
      if (s > 0) {
        const turn = rng.pick(['left', 'right']);
        heading = (heading + (turn === 'left' ? 3 : 1)) % 4;
      }
      const dist = rng.int(2, 9);
      x += vectors[heading][0] * dist;
      y += vectors[heading][1] * dist;
      if (s === 0) moves.push(`walks ${dist} m in the starting direction`);
      else moves.push(`${rng.chance(0.5) ? 'turns' : 'turns again'} and walks ${dist} m`);
    }

    if (x === 0 && y === 0) return null;
    const correct = directionName(x, y);
    const wrongOptions = DIRS.filter((d) => d !== correct)
      .filter((d) => d !== undefined)
      .slice(0, 3);
    // Use a rotating set of plausible wrong directions.
    const startIndex = rng.int(0, 3);
    const picks: string[] = [];
    for (let k = 0; k < DIRS.length && picks.length < 3; k += 1) {
      const candidate = DIRS[(startIndex + k) % DIRS.length];
      if (candidate !== correct && !picks.includes(candidate)) picks.push(candidate);
    }
    void wrongOptions;

    return buildQuestion(
      { id: `gen-dd-${difficulty}-${i}`, difficulty, category: 'direction-distance' },
      {
        prompt: `${name} starts facing north. ${name} makes a series of turns and walks. After the final move, in which direction is ${name} from the starting point?`,
        correct,
        diagram: {
          kind: 'grid',
          caption: 'Trace each turn on the grid. North is up.',
          rows: [
            ['', 'N', ''],
            ['W', 'Start', 'E'],
            ['', 'S', ''],
          ],
        },
        whyCorrect: `The moves end ${Math.abs(x)} m ${x >= 0 ? 'east' : 'west'} and ${Math.abs(y)} m ${y >= 0 ? 'north' : 'south'}, so ${name} is ${correct.toLowerCase()} of the start.`,
        steps: [
          `${name} begins at the origin facing north.`,
          `The turns are applied one after another: ${moves.join(', ')}.`,
          `The final position is ${x} m east/west and ${y} m north/south, giving the direction ${correct}.`,
        ],
        wrongs: picks.map((option) => ({
          text: option,
          why: `${option} does not match the final position (${Math.abs(x)} m horizontally, ${Math.abs(y)} m vertically). Trace each turn again from the start.`,
        })),
      },
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Blood relations                                                     */
/* ------------------------------------------------------------------ */

const MALE = ['Arjun', 'Ravi', 'Karan', 'Dev', 'Rohan', 'Amit', 'Vikram', 'Sam', 'Noah', 'Leo'];
const FEMALE = ['Priya', 'Maya', 'Riya', 'Anita', 'Sara', 'Neha', 'Ella', 'Isha', 'Lila', 'Tara'];
const ANY = [...MALE, ...FEMALE];

interface BloodTemplate {
  build: (n: { male: () => string; female: () => string; any: () => string }) => {
    prompt: string;
    answer: string;
    steps: string[];
  };
  tier: 'easy' | 'medium' | 'hard';
}

const BLOOD_TEMPLATES: BloodTemplate[] = [
  {
    tier: 'easy',
    build: ({ male: m, female: f, any: a }) => {
      const p = f();
      const q = f();
      const r = a();
      return {
        prompt: `${p} is ${q}'s mother. ${q} is ${r}'s sister. How is ${p} related to ${r}?`,
        answer: 'Mother',
        steps: [
          `In the first statement, ${p} is the mother of ${q}.`,
          `In the second statement, ${q} is the sister of ${r}, so ${q} and ${r} have the same parents.`,
          `Therefore ${p} is also ${r}'s mother.`,
        ],
      };
    },
  },
  {
    tier: 'easy',
    build: ({ male: m, female: f, any: a }) => {
      const p = m();
      const q = f();
      const r = a();
      return {
        prompt: `${p} is ${q}'s brother. ${q} is ${r}'s mother. How is ${p} related to ${r}?`,
        answer: 'Uncle',
        steps: [
          `${p} is the brother of ${q}, so ${p} is ${q}'s sibling.`,
          `${q} is ${r}'s mother.`,
          `A male sibling of a mother is her child's uncle.`,
        ],
      };
    },
  },
  {
    tier: 'easy',
    build: ({ male: m, female: f, any: a }) => {
      const r = a();
      const s = a();
      const t = f();
      return {
        prompt: `${r} is ${s}'s son. ${t} is ${s}'s mother. How is ${t} related to ${r}?`,
        answer: 'Grandmother',
        steps: [
          `${s} is ${r}'s parent, and ${t} is ${s}'s mother.`,
          `So ${t} is the parent of ${r}'s parent.`,
          `A parent's mother is the grandmother.`,
        ],
      };
    },
  },
  {
    tier: 'medium',
    build: ({ male: m, female: f, any: a }) => {
      const mm = f();
      const n = f();
      const o = m();
      return {
        prompt: `${mm} is ${n}'s daughter. ${n} is ${o}'s wife. How is ${o} related to ${mm}?`,
        answer: 'Father',
        steps: [
          `${n} is the wife of ${o}, so ${o} is ${n}'s husband.`,
          `${mm} is ${n}'s daughter.`,
          `The husband of a mother is the father, so ${o} is ${mm}'s father.`,
        ],
      };
    },
  },
  {
    tier: 'medium',
    build: ({ male: m, female: f, any: a }) => {
      const a1 = m();
      const b = m();
      const c = f();
      return {
        prompt: `${a1} and ${b} are brothers. ${c} is ${a1}'s daughter. How is ${b} related to ${c}?`,
        answer: 'Uncle',
        steps: [
          `${a1} and ${b} are brothers, so ${b} is ${a1}'s sibling.`,
          `${c} is ${a1}'s daughter.`,
          `The brother of a father is an uncle.`,
        ],
      };
    },
  },
  {
    tier: 'medium',
    build: ({ male: m, female: f, any: a }) => {
      const k = f();
      const l = m();
      const mm = a();
      return {
        prompt: `${k} is ${l}'s sister. ${l} is ${mm}'s father. How is ${k} related to ${mm}?`,
        answer: 'Aunt',
        steps: [
          `${k} is ${l}'s sister, so ${k} is ${l}'s sibling.`,
          `${l} is ${mm}'s father.`,
          `The sister of a father is an aunt.`,
        ],
      };
    },
  },
  {
    tier: 'medium',
    build: ({ male: m, female: f, any: a }) => {
      const x = m();
      const y = a();
      const z = m();
      return {
        prompt: `${x} is ${y}'s father. ${z} is ${y}'s son. How is ${x} related to ${z}?`,
        answer: 'Grandfather',
        steps: [
          `${x} is ${y}'s father.`,
          `${z} is ${y}'s son, so ${y} is ${z}'s parent.`,
          `The father of a parent is a grandfather.`,
        ],
      };
    },
  },
  {
    tier: 'hard',
    build: ({ male: m, female: f, any: a }) => {
      const a1 = m();
      const b = f();
      const c = f();
      return {
        prompt: `${a1} is the son of ${b}. ${b} is the daughter of ${c}. How is ${a1} related to ${c}?`,
        answer: 'Grandson',
        steps: [
          `${a1} is the son of ${b}.`,
          `${b} is the daughter of ${c}, so ${c} is ${b}'s parent.`,
          `A son of a daughter is a grandson.`,
        ],
      };
    },
  },
  {
    tier: 'hard',
    build: ({ male: m, female: f, any: a }) => {
      const p = m();
      const q = f();
      const r = a();
      return {
        prompt: `${p} is ${q}'s brother. ${q} is ${r}'s daughter. How is ${p} related to ${r}?`,
        answer: 'Son',
        steps: [
          `${q} is ${r}'s daughter, so ${r} is ${q}'s parent.`,
          `${p} is ${q}'s brother, so ${p} is also a child of ${r}.`,
          `The male child of a parent is a son.`,
        ],
      };
    },
  },
  {
    tier: 'hard',
    build: ({ male: m, female: f, any: a }) => {
      const x = f();
      const y = a();
      const z = a();
      return {
        prompt: `${x} is ${y}'s father's sister. How is ${x} related to ${y}?`,
        answer: 'Aunt',
        steps: [
          `${y}'s father's sister is ${y}'s aunt.`,
          `The statement names ${x} as that sister.`,
          `Therefore ${x} is ${y}'s aunt.`,
        ],
      };
    },
  },
  {
    tier: 'hard',
    build: ({ male: m, female: f, any: a }) => {
      const p = f();
      const q = m();
      return {
        prompt: `${p} is ${q}'s son's wife. How is ${p} related to ${q}?`,
        answer: 'Daughter-in-law',
        steps: [
          `${p} is the wife of ${q}'s son.`,
          `A son's wife is a daughter-in-law.`,
          `Therefore ${p} is ${q}'s daughter-in-law.`,
        ],
      };
    },
  },
  {
    tier: 'hard',
    build: ({ male: m, female: f, any: a }) => {
      const r = f();
      const s = a();
      return {
        prompt: `${r} is ${s}'s brother's daughter. How is ${r} related to ${s}?`,
        answer: 'Niece',
        steps: [
          `The brother's daughter is ${s}'s niece.`,
          `The statement names ${r} as that daughter.`,
          `Therefore ${r} is ${s}'s niece.`,
        ],
      };
    },
  },
];

export function generateBloodRelations(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`blood-relations:${difficulty}`);
  const tier =
    difficulty === 'very-easy' || difficulty === 'easy'
      ? 'easy'
      : difficulty === 'medium' || difficulty === 'intermediate'
        ? 'medium'
        : 'hard';
  const templates = BLOOD_TEMPLATES.filter((t) => t.tier === tier);
  const allRelations = [
    'Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Grandfather',
    'Grandmother', 'Son', 'Daughter', 'Nephew', 'Niece', 'Cousin',
    'Daughter-in-law', 'Mother-in-law',
  ];
  const usedNames = new Set<string>();
  const nameFactory = {
    male: () => {
      for (let attempt = 0; attempt < 30; attempt += 1) {
        const n = rng.pick(MALE);
        if (!usedNames.has(n)) {
          usedNames.add(n);
          return n;
        }
      }
      return rng.pick(MALE);
    },
    female: () => {
      for (let attempt = 0; attempt < 30; attempt += 1) {
        const n = rng.pick(FEMALE);
        if (!usedNames.has(n)) {
          usedNames.add(n);
          return n;
        }
      }
      return rng.pick(FEMALE);
    },
    any: () => {
      for (let attempt = 0; attempt < 30; attempt += 1) {
        const n = rng.pick(ANY);
        if (!usedNames.has(n)) {
          usedNames.add(n);
          return n;
        }
      }
      return rng.pick(ANY);
    },
  };

  return generateMany(count, (i) => {
    usedNames.clear();
    const template = templates[i % templates.length];
    const built = template.build(nameFactory);
    const wrongs = rng
      .sample(allRelations.filter((r) => r !== built.answer), 3)
      .map((relation) => ({
        text: relation,
        why: `"${relation}" is not supported by the family statements. Re-read each link: ${built.steps.join(' ')}`,
      }));

    return buildQuestion(
      { id: `gen-br-${difficulty}-${i}`, difficulty, category: 'blood-relations' },
      {
        prompt: built.prompt,
        correct: built.answer,
        whyCorrect: built.steps[built.steps.length - 1],
        steps: built.steps,
        wrongs,
      },
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Ordering and ranking                                                */
/* ------------------------------------------------------------------ */

export function generateOrdering(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`ordering-ranking:${difficulty}`);
  const names = ['Aarav', 'Bella', 'Chintu', 'Dhruv', 'Esha', 'Farhan', 'Gia', 'Harsh', 'Ira', 'Jai', 'Kiara', 'Laksh'];

  return generateMany(count, (i) => {
    // Height ordering appears at every level with a different depth.
    if (rng.chance(0.4)) {
      const size = difficulty === 'very-easy' || difficulty === 'easy' ? 3 : difficulty === 'extreme' ? 5 : 4;
      const chosen = rng.sample(names, size);
      const order = rng.shuffle(chosen); // order[0] tallest
      const statements: string[] = [];
      for (let k = 0; k < order.length - 1; k += 1) {
        statements.push(`${order[k]} is taller than ${order[k + 1]}`);
      }
      const askTallest = rng.chance(0.5);
      const correct = askTallest ? order[0] : order[order.length - 1];
      const prompt = `${statements.join('. ')}. Who is the ${askTallest ? 'tallest' : 'shortest'}?`;
      return buildQuestion(
        { id: `gen-or-${difficulty}-${i}`, difficulty, category: 'ordering-ranking' },
        {
          prompt,
          correct,
          whyCorrect: `The chain orders them from tallest to shortest: ${order.join(' > ')}. So ${correct} is the ${askTallest ? 'tallest' : 'shortest'}.`,
          steps: [
            'Join the comparisons into one chain.',
            `The order is ${order.join(' > ')}.`,
            `${correct} is at the ${askTallest ? 'top' : 'bottom'} of the chain.`,
          ],
          wrongs: rng
            .sample(order.filter((n) => n !== correct), 3)
            .map((n) => ({
              text: n,
              why: `${n} is not at the ${askTallest ? 'top' : 'bottom'} of the chain ${order.join(' > ')}.`,
            })),
        },
        rng,
      );
    }

    if (difficulty === 'very-easy' || difficulty === 'easy') {
      const total = rng.int(15, 40);
      const rank = rng.int(2, total - 1);
      const correct = total - rank + 1;
      return buildQuestion(
        { id: `gen-or-${difficulty}-${i}`, difficulty, category: 'ordering-ranking' },
        {
          prompt: `In a class of ${total} students, ${rng.pick(names)} ranks ${rank}th from the top. What is the rank from the bottom?`,
          correct: `${correct}th`,
          whyCorrect: `Rank from bottom = total − rank from top + 1 = ${total} − ${rank} + 1 = ${correct}.`,
          steps: [
            `Use the formula: bottom rank = total − top rank + 1.`,
            `Substitute: ${total} − ${rank} + 1 = ${correct}.`,
            `The rank from the bottom is ${correct}.`,
          ],
          wrongs: [
            {
              text: `${total - rank}th`,
              why: `This forgets the "+ 1". The person at rank ${rank} is counted once.`,
            },
            {
              text: `${total - rank + 2}th`,
              why: `This is one too many. Use ${total} − ${rank} + 1.`,
            },
            {
              text: `${rank}th`,
              why: `The rank from the bottom is generally different from the rank from the top.`,
            },
          ],
        },
        rng,
      );
    }

    const left = rng.int(4, 20);
    const right = rng.int(4, 20);
    const total = left + right - 1;
    return buildQuestion(
      { id: `gen-or-${difficulty}-${i}`, difficulty, category: 'ordering-ranking' },
      {
        prompt: `In a row, ${rng.pick(names)} is ${left}th from the left and ${right}th from the right. How many people are in the row?`,
        correct: String(total),
        whyCorrect: `Total = left rank + right rank − 1 = ${left} + ${right} − 1 = ${total}.`,
        steps: [
          'The person is counted in both the left and right counts.',
          `Add the ranks and subtract the double count: ${left} + ${right} − 1.`,
          `That gives ${total} people.`,
        ],
        wrongs: [
          {
            text: String(left + right),
            why: `This counts the person twice. Subtract 1: ${left} + ${right} − 1 = ${total}.`,
          },
          {
            text: String(total - 1),
            why: `This is one too few. The person is counted in both ranks, so subtract only 1.`,
          },
          {
            text: String(total + 1),
            why: `This adds an extra person. Total = ${left} + ${right} − 1.`,
          },
        ],
      },
      rng,
    );
  });
}
