import type { Difficulty, Question } from '../../types';
import { Rng } from '../../lib/random';
import { buildQuestion, generateMany, type Draft } from '../factory';

/* ------------------------------------------------------------------ */
/* Logical deduction (syllogisms)                                      */
/* ------------------------------------------------------------------ */

const CHAINS: Array<[string, string, string]> = [
  ['dogs', 'mammals', 'animals'],
  ['roses', 'flowers', 'plants'],
  ['sparrows', 'birds', 'animals'],
  ['carrots', 'vegetables', 'foods'],
  ['squares', 'rectangles', 'quadrilaterals'],
  ['novels', 'books', 'publications'],
  ['tigers', 'carnivores', 'animals'],
  ['oaks', 'trees', 'plants'],
  ['violins', 'instruments', 'objects'],
  ['cubes', 'cuboids', 'solids'],
  ['sonnets', 'poems', 'writings'],
];

const DISJOINT: Array<[string, string, string]> = [
  ['cats', 'mammals', 'fish'],
  ['roses', 'plants', 'stones'],
  ['squares', 'rectangles', 'circles'],
  ['sparrows', 'birds', 'mammals'],
  ['cubes', 'solids', 'liquids'],
  ['novels', 'books', 'vehicles'],
  ['tigers', 'animals', 'plants'],
  ['oaks', 'plants', 'animals'],
];

const ADJECTIVES = ['brown', 'small', 'useful', 'heavy', 'fragile'];

export function generateLogicalDeduction(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`logical-deduction:${difficulty}`);
  const modes =
    difficulty === 'very-easy' || difficulty === 'easy'
      ? ['allAll']
      : difficulty === 'medium'
        ? ['allAll', 'allSome']
        : difficulty === 'intermediate'
          ? ['allSome', 'noAll']
          : difficulty === 'hard'
            ? ['noAll', 'allNo', 'allSome']
            : ['allNo', 'noAll', 'allAll'];

  return generateMany(count, (i) => {
    const mode = modes[i % modes.length];
    let draft: Draft;

    if (mode === 'allAll') {
      const [a, b, c] = rng.pick(CHAINS);
      draft = {
        prompt: `Assume these statements are true:\n1. All ${a} are ${b}.\n2. All ${b} are ${c}.\n\nWhich conclusion must be true?`,
        correct: `All ${a} are ${c}.`,
        whyCorrect: `Every ${a.replace(/s$/, '')} is a ${b.replace(/s$/, '')}, and every ${b.replace(/s$/, '')} is a ${c.replace(/s$/, '')}. So every ${a.replace(/s$/, '')} must also be a ${c.replace(/s$/, '')}.`,
        steps: [
          `The first statement puts all ${a} inside the group of ${b}.`,
          `The second statement puts all ${b} inside the group of ${c}.`,
          `Nesting the groups gives ${a} ⊆ ${b} ⊆ ${c}, so all ${a} are ${c}.`,
        ],
        wrongs: [
          {
            text: `All ${c} are ${a}.`,
            why: `The nests only go one way. ${c} may contain many things that are not ${a}.`,
          },
          {
            text: `Some ${a} are not ${c}.`,
            why: `This contradicts the statements; every ${a.replace(/s$/, '')} is inside ${c}.`,
          },
          {
            text: `No ${a} are ${c}.`,
            why: `This contradicts the nesting: all ${a} are inside ${b}, and all ${b} are inside ${c}.`,
          },
        ],
      };
    } else if (mode === 'allSome') {
      const [a, b] = rng.pick(CHAINS);
      const trait = rng.pick(ADJECTIVES);
      draft = {
        prompt: `Assume these statements are true:\n1. All ${a} are ${b}.\n2. Some ${a} are ${trait}.\n\nWhich conclusion must be true?`,
        correct: `Some ${b} are ${trait}.`,
        whyCorrect: `The ${a} that are ${trait} also belong to ${b}, because all ${a} are ${b}. So at least some ${b} are ${trait}.`,
        steps: [
          `Statement 2 tells us at least one ${a.replace(/s$/, '')} is ${trait}.`,
          `Statement 1 says every ${a.replace(/s$/, '')} is also a ${b.replace(/s$/, '')}.`,
          `That same ${trait} ${a.replace(/s$/, '')} is therefore a ${b.replace(/s$/, '')} that is ${trait}: some ${b} are ${trait}.`,
        ],
        wrongs: [
          {
            text: `All ${b} are ${trait}.`,
            why: `Only some ${a} are ${trait}. ${b} may contain other things that are not ${trait}.`,
          },
          {
            text: `No ${a} are ${trait}.`,
            why: `This directly contradicts statement 2.`,
          },
          {
            text: `All ${a} are ${trait}.`,
            why: `Statement 2 says some, not all. We cannot know about the remaining ${a}.`,
          },
        ],
      };
    } else if (mode === 'noAll') {
      const [a, b, c] = rng.pick(DISJOINT);
      draft = {
        prompt: `Assume these statements are true:\n1. No ${a} are ${b}.\n2. All ${c} are ${a}.\n\nWhich conclusion must be true?`,
        correct: `No ${c} are ${b}.`,
        whyCorrect: `All ${c} are ${a}, and ${a} and ${b} do not overlap. So nothing in ${c} can be in ${b}.`,
        steps: [
          `Statement 2 places every ${c} inside ${a}.`,
          `Statement 1 says ${a} and ${b} have no members in common.`,
          `Therefore ${c} and ${b} also share no members: no ${c} are ${b}.`,
        ],
        wrongs: [
          {
            text: `Some ${c} are ${b}.`,
            why: `All ${c} are ${a}, and no ${a} are ${b}, so this is impossible.`,
          },
          {
            text: `All ${b} are ${c}.`,
            why: `The statements say nothing about all ${b}. ${b} stays outside ${a}, and ${c} is inside ${a}.`,
          },
          {
            text: `All ${c} are ${b}.`,
            why: `This directly contradicts the fact that ${c} ⊆ ${a} and ${a} ∩ ${b} is empty.`,
          },
        ],
      };
    } else {
      const [a, b, c] = rng.pick(CHAINS);
      draft = {
        prompt: `Assume these statements are true:\n1. All ${a} are ${b}.\n2. No ${b} are ${c}.\n\nWhich conclusion must be true?`,
        correct: `No ${a} are ${c}.`,
        whyCorrect: `All ${a} are ${b}, and ${b} never overlaps ${c}. So ${a}, being inside ${b}, cannot overlap ${c}.`,
        steps: [
          `Every ${a.replace(/s$/, '')} is a ${b.replace(/s$/, '')}.`,
          `No ${b.replace(/s$/, '')} is a ${c.replace(/s$/, '')}.`,
          `A ${a.replace(/s$/, '')} is always a ${b.replace(/s$/, '')}, so it can never be a ${c.replace(/s$/, '')}.`,
        ],
        wrongs: [
          {
            text: `Some ${a} are ${c}.`,
            why: `This contradicts "no ${b} are ${c}" and the fact that all ${a} are ${b}.`,
          },
          {
            text: `All ${a} are ${c}.`,
            why: `This also contradicts the statements; no part of ${a} can be in ${c}.`,
          },
          {
            text: `All ${c} are ${a}.`,
            why: `Nothing places all ${c} inside ${a}. The statements only exclude overlap.`,
          },
        ],
      };
    }

    return buildQuestion(
      { id: `gen-ld-${difficulty}-${i}`, difficulty, category: 'logical-deduction' },
      draft,
      rng,
    );
  });
}

/* ------------------------------------------------------------------ */
/* Statement and conclusion (conditionals)                             */
/* ------------------------------------------------------------------ */

interface EventPair {
  a: string;
  b: string;
  aPast: string;
  bPast: string;
}

const EVENT_PAIRS: EventPair[] = [
  { a: 'it rains', aPast: 'it rained', b: 'the match is cancelled', bPast: 'the match was cancelled' },
  { a: 'the alarm rings', aPast: 'the alarm rang', b: 'the guard opens the gate', bPast: 'the guard opened the gate' },
  { a: 'Maya studies', aPast: 'Maya studied', b: 'Maya passes the test', bPast: 'Maya passed the test' },
  { a: 'the battery is empty', aPast: 'the battery was empty', b: 'the phone switches off', bPast: 'the phone switched off' },
  { a: 'the temperature falls below zero', aPast: 'the temperature fell below zero', b: 'the pond freezes', bPast: 'the pond froze' },
  { a: 'the oven is switched on', aPast: 'the oven was switched on', b: 'the cake bakes', bPast: 'the cake baked' },
];

const CHAIN_EVENTS: Array<[string, string, string, string, string, string]> = [
  [
    'it rains',
    'the ground gets wet',
    'the match is cancelled',
    'it rained',
    'the ground got wet',
    'the match was cancelled',
  ],
  [
    'the alarm rings',
    'the guard is alerted',
    'the gate closes',
    'the alarm rang',
    'the guard was alerted',
    'the gate closed',
  ],
  [
    'Maya studies',
    'Maya learns the topic',
    'Maya passes the test',
    'Maya studied',
    'Maya learned the topic',
    'Maya passed the test',
  ],
];

export function generateStatementConclusion(difficulty: Difficulty, count = 12): Question[] {
  const rng = new Rng(`statement-conclusion:${difficulty}`);
  const modes =
    difficulty === 'very-easy' || difficulty === 'easy'
      ? ['modusPonens', 'modusPonens', 'chain']
      : difficulty === 'medium'
        ? ['modusTollens', 'modusPonens']
        : difficulty === 'intermediate'
          ? ['chain', 'modusTollens']
          : difficulty === 'hard'
            ? ['invalid', 'modusTollens', 'chain']
            : ['invalid', 'chain', 'modusTollens'];

  return generateMany(count, (i) => {
    const mode = modes[i % modes.length];
    let draft: Draft;

    if (mode === 'modusPonens') {
      const e = rng.pick(EVENT_PAIRS);
      draft = {
        prompt: `Statement: If ${e.a}, then ${e.b}.\nFact: ${e.aPast[0].toUpperCase()}${e.aPast.slice(1)}.\n\nWhich conclusion must be true?`,
        correct: `${e.bPast[0].toUpperCase()}${e.bPast.slice(1)}.`,
        whyCorrect: `The condition happened. The if-then rule says the result must happen whenever the condition is true, so it must have happened.`,
        steps: [
          `The rule is: ${e.a} → ${e.b}.`,
          `The fact confirms the condition (${e.aPast}).`,
          `The rule forces the result: ${e.bPast}.`,
        ],
        wrongs: [
          {
            text: `${e.bPast[0].toUpperCase()}${e.bPast.slice(1)} did not happen.`,
            why: `This contradicts the rule: when the condition happens, the result must happen.`,
          },
          {
            text: `${e.aPast[0].toUpperCase()}${e.aPast.slice(1)} did not happen.`,
            why: `This contradicts the given fact.`,
          },
          {
            text: 'No definite conclusion follows.',
            why: `The result does follow. The condition is confirmed, so the rule applies.`,
          },
        ],
      };
    } else if (mode === 'modusTollens') {
      const e = rng.pick(EVENT_PAIRS);
      draft = {
        prompt: `Statement: If ${e.a}, then ${e.b}.\nFact: ${e.bPast[0].toUpperCase()}${e.bPast.slice(1)} did not happen.\n\nWhich conclusion must be true?`,
        correct: `${e.aPast[0].toUpperCase()}${e.aPast.slice(1)} did not happen.`,
        whyCorrect: `If the condition had happened, the result would have happened. The result did not happen, so the condition could not have happened.`,
        steps: [
          `The rule is: ${e.a} → ${e.b}.`,
          `The result did not happen.`,
          `A true rule would have produced the result, so the condition must be false: ${e.aPast} did not happen.`,
        ],
        wrongs: [
          {
            text: `${e.aPast[0].toUpperCase()}${e.aPast.slice(1)}.`,
            why: `If this were true, the rule would have made the result happen, but it did not.`,
          },
          {
            text: `${e.bPast[0].toUpperCase()}${e.bPast.slice(1)}.`,
            why: `This contradicts the fact that the result did not happen.`,
          },
          {
            text: 'No definite conclusion follows.',
            why: `There is a definite conclusion: the condition cannot have happened.`,
          },
        ],
      };
    } else if (mode === 'chain') {
      const [a, b, c, aPast, , cPast] = rng.pick(CHAIN_EVENTS);
      draft = {
        prompt: `Statements:\n1. If ${a}, then ${b}.\n2. If ${b}, then ${c}.\nFact: ${aPast[0].toUpperCase()}${aPast.slice(1)}.\n\nWhich conclusion must be true?`,
        correct: `${cPast[0].toUpperCase()}${cPast.slice(1)}.`,
        whyCorrect: `The first rule gives "${b}", and the second rule then gives "${c}".`,
        steps: [
          `The fact triggers rule 1: ${a} → ${b}.`,
          `Now ${b} is true, which triggers rule 2: ${b} → ${c}.`,
          `The chain forces the final result: ${cPast}.`,
        ],
        wrongs: [
          {
            text: `${cPast[0].toUpperCase()}${cPast.slice(1)} did not happen.`,
            why: `The two rules are linked. The first fact forces the middle event, which forces the final event.`,
          },
          {
            text: `${aPast[0].toUpperCase()}${aPast.slice(1)} did not happen.`,
            why: `This contradicts the given fact.`,
          },
          {
            text: 'No definite conclusion follows.',
            why: `The chain gives a definite conclusion: ${cPast}.`,
          },
        ],
      };
    } else {
      const e = rng.pick(EVENT_PAIRS);
      draft = {
        prompt: `Statement: If ${e.a}, then ${e.b}.\nFact: ${e.bPast[0].toUpperCase()}${e.bPast.slice(1)}.\n\nWhich conclusion definitely follows?`,
        correct: 'No definite conclusion about the condition follows.',
        whyCorrect: `The result happened. This tells us nothing about the condition, because the result could happen for other reasons too.`,
        steps: [
          `The rule only works in one direction: ${e.a} → ${e.b}.`,
          `The fact confirms the result (${e.bPast}), not the condition.`,
          `The condition may or may not have happened, so no definite conclusion about it follows.`,
        ],
        wrongs: [
          {
            text: `${e.aPast[0].toUpperCase()}${e.aPast.slice(1)}.`,
            why: `This is the reverse of the rule, which is not valid. The result can have other causes.`,
          },
          {
            text: `${e.aPast[0].toUpperCase()}${e.aPast.slice(1)} did not happen.`,
            why: `We cannot rule out the condition either. The result alone does not decide it.`,
          },
          {
            text: `${e.bPast[0].toUpperCase()}${e.bPast.slice(1)} did not happen.`,
            why: `This contradicts the given fact.`,
          },
        ],
      };
    }

    return buildQuestion(
      { id: `gen-sc-${difficulty}-${i}`, difficulty, category: 'statement-conclusion' },
      draft,
      rng,
    );
  });
}
