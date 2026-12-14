import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { useStoredState } from '../hooks/useStoredState';
import { formatDateKey, todayKey } from '../lib/daily';

export function DailyCard() {
  const state = useStoredState();
  const key = todayKey();
  const result = state.daily[key];
  const completed = result?.completed ?? false;

  return (
    <section className="daily-card">
      <div className="daily-card__glow" aria-hidden="true" />
      <div className="daily-card__main">
        <span className="daily-card__badge">
          <Icon name="sparkle" size={15} /> Daily challenge
        </span>
        <h2>{completed ? 'Today’s challenge is complete' : 'One puzzle set. Every day.'}</h2>
        <p className="daily-card__date">{formatDateKey(key)}</p>
        <p className="daily-card__copy">
          {completed
            ? `You scored ${result.correct}/${result.total}. A fresh challenge arrives tomorrow — keep the habit going.`
            : 'Five mixed questions from medium to hard. Same challenge for everyone, every day. No timer, no pressure.'}
        </p>
        <div className="daily-card__meta">
          <span>
            <Icon name="target" size={15} /> Medium – Hard
          </span>
          <span>
            <Icon name="layers" size={15} /> 5 questions
          </span>
          <span>
            <Icon name="clock" size={15} /> No timer
          </span>
        </div>
        <div className="daily-card__actions">
          {completed ? (
            <span className="daily-done">
              <Icon name="check" size={16} /> Completed today · {result.accuracy}% accuracy
            </span>
          ) : (
            <Link to="/quiz?mode=daily" className="btn btn--dark btn--md">
              Start today’s challenge
              <Icon name="arrowRight" size={17} />
            </Link>
          )}
          <Link to="/challenges" className="text-link">
            About challenges <Icon name="arrowRight" size={15} />
          </Link>
        </div>
      </div>
      <div className="daily-card__art" aria-hidden="true">
        <div className="daily-orbit daily-orbit--one" />
        <div className="daily-orbit daily-orbit--two" />
        <div className="daily-tile">
          <span className="daily-tile__day">DAY</span>
          <span className="daily-tile__num">{new Date().getDate()}</span>
          <span className="daily-tile__label">
            {completed ? 'DONE' : 'READY'}
          </span>
        </div>
      </div>
    </section>
  );
}
