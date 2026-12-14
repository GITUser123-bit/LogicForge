import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Difficulty } from '../types';
import { DIFFICULTIES, QUIZ_LENGTHS } from '../data/constants';
import { DailyCard } from '../components/DailyCard';
import { DifficultyCard } from '../components/DifficultyCard';
import { Icon } from '../components/Icon';
import { ButtonLink, Eyebrow, SectionHeading, StatCard } from '../components/ui';
import { usePageMeta } from '../hooks/usePageMeta';
import { useStoredState } from '../hooks/useStoredState';
import { useSettings } from '../hooks/useSettings';
import { percent, classNames } from '../lib/utils';

export function Challenges() {
  usePageMeta(
    'Challenges - LogicForge',
    'Take a streak-based reasoning challenge with rising difficulty, or play the free daily challenge. Track your best streak without an account.',
    '/challenges',
  );

  const state = useStoredState();
  const { settings } = useSettings();
  const [startDifficulty, setStartDifficulty] = useState<Difficulty>('hard');
  const [length, setLength] = useState(10);

  const challengeSessions = state.sessions.filter((session) => session.mode === 'challenge');
  const challengeAttempts = challengeSessions.reduce((sum, s) => sum + s.total, 0);
  const challengeCorrect = challengeSessions.reduce((sum, s) => sum + s.correct, 0);
  const bestStreak = Math.max(
    state.stats.bestStreak,
    ...challengeSessions.map((s) => s.bestStreak),
    0,
  );

  return (
    <div className="page">
      <section className="page-hero page-hero--challenges">
        <div className="container page-hero__split">
          <div>
            <Eyebrow icon="flame">Challenge mode</Eyebrow>
            <h1>Test your limits.</h1>
            <p>
              One question at a time, but the ladder moves. Every four correct answers push the
              difficulty up. A wrong answer resets your streak — so staying calm matters as much as
              speed.
            </p>
            <div className="page-hero__actions">
              <a href="#challenge-setup" className="btn btn--primary btn--lg">
                Build a challenge
                <Icon name="arrowRight" size={18} />
              </a>
              <Link to="/practice" className="btn btn--ghost btn--lg">
                Free practice
              </Link>
            </div>
          </div>
          <div className="challenge-art" aria-hidden="true">
            <div className="challenge-art__ring" />
            <div className="challenge-art__flame">
              <Icon name="flame" size={52} />
            </div>
            <div className="challenge-art__badge">
              Best streak <strong>{bestStreak}</strong>
            </div>
            <div className="challenge-art__chip challenge-art__chip--one">×2 points</div>
            <div className="challenge-art__chip challenge-art__chip--two">+25 bonus</div>
          </div>
        </div>
      </section>

      <section className="section" id="challenge-setup">
        <div className="container">
          <div className="challenge-layout">
            <div className="challenge-config">
              <SectionHeading
                align="left"
                eyebrow="Set the bar"
                title="Choose your starting level"
                description="The challenge begins here and climbs one level every four questions."
              />
              <div className="difficulty-grid difficulty-grid--practice">
                {DIFFICULTIES.map((item) => (
                  <DifficultyCard
                    key={item.id}
                    meta={item}
                    compact
                    active={startDifficulty === item.id}
                    onClick={() => setStartDifficulty(item.id)}
                  />
                ))}
              </div>

              <div className="challenge-length">
                <span className="field__label">Challenge length</span>
                <div className="segmented" role="radiogroup" aria-label="Challenge length">
                  {QUIZ_LENGTHS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={length === value}
                      className={classNames('segmented__item', length === value && 'is-active')}
                      onClick={() => setLength(value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <div className="challenge-start">
                <ButtonLink
                  to={`/quiz?mode=challenge&difficulty=${startDifficulty}&category=all&length=${length}&timer=${settings.timer}`}
                  size="lg"
                  iconLeft="flame"
                  iconRight="arrowRight"
                >
                  Start challenge · {length} questions
                </ButtonLink>
                <p>
                  <Icon name="clock" size={14} />
                  {settings.timer === 'off'
                    ? 'Timer is off. You can change it in Settings.'
                    : `A ${settings.timer} timer is applied from your settings.`}
                </p>
              </div>
            </div>

            <aside className="challenge-side">
              <div className="rules-card">
                <h3>
                  <Icon name="trophy" size={19} /> How challenge scoring works
                </h3>
                <ul className="rules-list">
                  <li>
                    <span className="rules-list__icon">1</span>
                    <div>
                      <strong>Double points</strong>
                      <p>Each correct answer earns twice the normal points for its difficulty.</p>
                    </div>
                  </li>
                  <li>
                    <span className="rules-list__icon">2</span>
                    <div>
                      <strong>Streak bonus</strong>
                      <p>Add 5 points for every answer in your current streak, up to +25.</p>
                    </div>
                  </li>
                  <li>
                    <span className="rules-list__icon">3</span>
                    <div>
                      <strong>Rising difficulty</strong>
                      <p>Every 4 questions the difficulty climbs one level, up to Extreme.</p>
                    </div>
                  </li>
                  <li>
                    <span className="rules-list__icon">4</span>
                    <div>
                      <strong>One slip resets the streak</strong>
                      <p>A wrong or timed-out answer takes your streak back to zero.</p>
                    </div>
                  </li>
                </ul>
                <Link to="/settings" className="text-link">
                  Change timer preference <Icon name="arrowRight" size={15} />
                </Link>
              </div>

              <div className="challenge-stats">
                <StatCard label="Best streak" value={bestStreak} icon="flame" tone="coral" />
                <StatCard label="Challenges played" value={challengeSessions.length} icon="trophy" tone="amber" />
                <StatCard
                  label="Challenge accuracy"
                  value={`${percent(challengeCorrect, challengeAttempts)}%`}
                  hint={`${challengeCorrect} correct of ${challengeAttempts}`}
                  icon="target"
                  tone="mint"
                />
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <SectionHeading
            eyebrow="Every day"
            title="The Daily Challenge"
            description="Five fixed questions, the same for everyone. Complete it once and your result is saved for the day."
          />
          <DailyCard />
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band cta-band--soft">
            <div className="cta-band__copy">
              <Eyebrow icon="layers">Need to warm up?</Eyebrow>
              <h2>Build confidence in practice first.</h2>
              <p>Practice mode has no timer and gives the same complete explanations.</p>
            </div>
            <div className="cta-band__actions">
              <ButtonLink to="/practice" variant="primary" size="lg" iconRight="arrowRight">
                Open practice
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
