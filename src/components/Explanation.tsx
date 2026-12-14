import type { Question } from '../types';
import { Icon } from './Icon';

const LETTERS = 'ABCDEFGH';

interface ExplanationProps {
  question: Question;
  selectedIndex: number | null;
  timedOut: boolean;
}

export function Explanation({ question, selectedIndex, timedOut }: ExplanationProps) {
  const correct = !timedOut && selectedIndex === question.answerIndex;
  const chosenText =
    selectedIndex === null ? null : question.options[selectedIndex];
  const yourFeedback =
    selectedIndex !== null ? question.optionFeedback[selectedIndex] : undefined;

  const otherWrong = question.options
    .map((option, index) => ({ option, index }))
    .filter(({ index }) => index !== question.answerIndex && index !== selectedIndex);

  return (
    <section
      className={`explanation ${correct ? 'explanation--correct' : 'explanation--wrong'} anim-rise`}
      aria-live="polite"
      aria-label={correct ? 'Correct answer explanation' : 'Incorrect answer explanation'}
    >
      <header className="explanation__head">
        <span className="explanation__icon">
          <Icon name={correct ? 'check' : 'close'} size={22} />
        </span>
        <div>
          <h3>{correct ? 'Correct!' : timedOut ? 'Time ran out' : 'Not quite — here is the reasoning'}</h3>
          <p>
            {correct
              ? 'Nice work. Here is the full reasoning behind the answer.'
              : 'Read the steps below, then apply the same thinking to the next question.'}
          </p>
        </div>
      </header>

      {!correct ? (
        <div className="explanation__compare">
          <div className="answer-box answer-box--wrong">
            <span className="answer-box__label">
              <Icon name="close" size={14} /> Your answer
            </span>
            <span className="answer-box__value">
              {timedOut ? 'No answer — time ran out' : chosenText ?? 'No answer selected'}
            </span>
            {yourFeedback ? <span className="answer-box__note">{yourFeedback}</span> : null}
          </div>
          <div className="answer-box answer-box--right">
            <span className="answer-box__label">
              <Icon name="check" size={14} /> Correct answer
            </span>
            <span className="answer-box__value">{question.options[question.answerIndex]}</span>
            <span className="answer-box__note">{question.whyCorrect}</span>
          </div>
        </div>
      ) : (
        <div className="explanation__correct-line">
          <span className="answer-box__label">
            <Icon name="check" size={14} /> Correct answer
          </span>
          <strong>{question.options[question.answerIndex]}</strong>
          <p>{question.whyCorrect}</p>
        </div>
      )}

      <div className="explanation__block">
        <h4>Step-by-step reasoning</h4>
        <ol className="steps">
          {question.steps.map((step, index) => (
            <li key={index}>
              <span className="steps__num">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {otherWrong.length > 0 ? (
        <div className="explanation__block">
          <h4>Why the other options are wrong</h4>
          <ul className="wrong-list">
            {otherWrong.map(({ option, index }) => (
              <li key={index}>
                <span className="wrong-list__letter">{LETTERS[index]}</span>
                <div>
                  <strong>{option}</strong>
                  <p>{question.optionFeedback[index]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {correct ? (
        <p className="explanation__tip">
          <Icon name="sparkle" size={15} /> Tip: the fastest solvers check the rule twice before they
          submit.
        </p>
      ) : null}
    </section>
  );
}
