import type { Question } from '../types';
import { CATEGORY_MAP } from '../data/constants';
import { DiagramView } from './Diagram';
import { Explanation } from './Explanation';
import { Icon, type IconName } from './Icon';
import { Button } from './ui';
import { classNames } from '../lib/utils';

const LETTERS = 'ABCDEFGH';

interface QuestionCardProps {
  question: Question;
  selected: number | null;
  submitted: boolean;
  timedOut: boolean;
  isLast: boolean;
  onSelect: (index: number) => void;
  onSubmit: () => void;
  onNext: () => void;
}

export function QuestionCard({
  question,
  selected,
  submitted,
  timedOut,
  isLast,
  onSelect,
  onSubmit,
  onNext,
}: QuestionCardProps) {
  const category = CATEGORY_MAP[question.category];
  const correct = !timedOut && selected === question.answerIndex;

  return (
    <div className="question-card anim-rise">
      <div className="question-card__meta">
        <span className="category-pill">
          <Icon name={category.icon as IconName} size={15} />
          {category.label}
        </span>
        <span className="question-card__hint">Choose one answer</span>
      </div>

      <h2 className="question-card__prompt">{question.prompt}</h2>

      {question.diagram ? (
        <div className="question-card__diagram">
          <DiagramView diagram={question.diagram} />
        </div>
      ) : null}

      <div
        className="options"
        role="radiogroup"
        aria-label="Answer choices"
      >
        {question.options.map((option, index) => {
          const isCorrect = submitted && index === question.answerIndex;
          const isChosenWrong = submitted && index === selected && !isCorrect;
          const isSelected = !submitted && index === selected;
          return (
            <button
              key={index}
              type="button"
              role="radio"
              aria-checked={index === selected}
              disabled={submitted}
              onClick={() => onSelect(index)}
              className={classNames(
                'option',
                isSelected && 'is-selected',
                isCorrect && 'is-correct',
                isChosenWrong && 'is-wrong',
                submitted && !isCorrect && !isChosenWrong && 'is-dimmed',
              )}
            >
              <span className="option__letter">{LETTERS[index]}</span>
              <span className="option__text">{option}</span>
              {isCorrect ? (
                <span className="option__status">
                  <Icon name="check" size={15} />
                  Correct answer
                </span>
              ) : null}
              {isChosenWrong ? (
                <span className="option__status">
                  <Icon name="close" size={15} />
                  Your answer
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {submitted ? (
        <Explanation question={question} selectedIndex={selected} timedOut={timedOut} />
      ) : null}

      <div className="question-card__actions">
        {!submitted ? (
          <>
            <p className="question-card__shortcut" aria-hidden="true">
              Tip: press <kbd>1</kbd>–<kbd>{Math.min(question.options.length, 9)}</kbd> to choose,{' '}
              <kbd>Enter</kbd> to submit.
            </p>
            <Button size="lg" onClick={onSubmit} disabled={selected === null} iconRight="arrowRight">
              Submit answer
            </Button>
          </>
        ) : (
          <>
            <p className={classNames('question-card__verdict', correct ? 'is-correct' : 'is-wrong')}>
              <Icon name={correct ? 'check' : 'close'} size={16} />
              {correct
                ? 'Correct answer — well reasoned.'
                : timedOut
                  ? 'Time ran out for this question.'
                  : 'Review the reasoning above, then continue.'}
            </p>
            <Button size="lg" onClick={onNext} iconRight="arrowRight">
              {isLast ? 'See results' : 'Next question'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
