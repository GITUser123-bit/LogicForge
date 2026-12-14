import type { QuizMode } from '../types';
import type { QuizResults } from '../lib/scoring';
import { performanceSummary } from '../lib/scoring';
import { formatClock } from '../lib/utils';
import { Icon } from './Icon';
import { Button, ButtonLink } from './ui';
import { Donut } from './Charts';

interface ResultsProps {
  results: QuizResults;
  mode: QuizMode;
  difficultyLabel: string;
  categoryLabel: string;
  onRetry: () => void;
  hideRetry?: boolean;
  onPracticeMore?: () => void;
  retryLabel?: string;
}

export function Results({
  results,
  mode,
  difficultyLabel,
  categoryLabel,
  onRetry,
  hideRetry,
  onPracticeMore,
  retryLabel = 'Try again',
}: ResultsProps) {
  const summary = performanceSummary(results.accuracy);
  const isChallenge = mode === 'challenge';
  const isDaily = mode === 'daily';

  const title = isDaily
    ? 'Daily challenge complete'
    : isChallenge
      ? 'Challenge run complete'
      : 'Session complete';

  return (
    <section className="results anim-rise">
      <header className="results__head">
        <span className={`results__trophy${isChallenge ? ' is-challenge' : ''}`}>
          <Icon name={isChallenge ? 'flame' : 'trophy'} size={30} />
        </span>
        <div>
          <h1>{title}</h1>
          <p>
            {difficultyLabel} · {categoryLabel} · {results.total} question
            {results.total === 1 ? '' : 's'}
          </p>
        </div>
        <div className="results__score">
          <span>Final score</span>
          <strong>{results.score}</strong>
          <em>points</em>
        </div>
      </header>

      <div className="results__main">
        <div className="results__viz">
          <Donut
            value={results.accuracy}
            caption="accuracy"
            tone={results.accuracy >= 70 ? 'mint' : results.accuracy >= 40 ? 'sky' : 'amber'}
          />
          <div className="results__viz-grid">
            <div>
              <span>Correct</span>
              <strong>{results.correct}</strong>
            </div>
            <div>
              <span>Incorrect</span>
              <strong>{results.incorrect}</strong>
            </div>
            <div>
              <span>Time</span>
              <strong>{formatClock(results.timeMs)}</strong>
            </div>
            <div>
              <span>Best streak</span>
              <strong>{results.bestStreak}</strong>
            </div>
          </div>
        </div>

        <div className="results__summary">
          <h2>{summary.title}</h2>
          <p>{summary.detail}</p>
          {isChallenge ? (
            <p className="results__note">
              <Icon name="flame" size={16} /> Challenge points double at higher levels, and your
              streak adds bonus points. Keep a long streak to climb faster.
            </p>
          ) : null}
          {isDaily ? (
            <p className="results__note">
              <Icon name="check" size={16} /> Your daily result is saved for today. A new challenge
              arrives tomorrow.
            </p>
          ) : null}
          {results.unanswered > 0 ? (
            <p className="results__note">
              <Icon name="clock" size={16} /> {results.unanswered} question
              {results.unanswered === 1 ? '' : 's'} timed out without an answer.
            </p>
          ) : null}
          <div className="results__actions">
            {!hideRetry ? (
              <Button onClick={onRetry} iconLeft="refresh">
                {retryLabel}
              </Button>
            ) : null}
            {onPracticeMore ? (
              <Button variant="secondary" onClick={onPracticeMore} iconLeft="play">
                Practise more
              </Button>
            ) : null}
            <ButtonLink to="/challenges" variant="ghost">
              Challenges
            </ButtonLink>
            <ButtonLink to="/" variant="ghost">
              Return home
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
