import { Link } from 'react-router-dom';
import { CATEGORY_MAP, CATEGORIES, DIFFICULTIES, DIFFICULTY_MAP } from '../data/constants';
import { BarList, Donut } from '../components/Charts';
import { Icon } from '../components/Icon';
import { ButtonLink, EmptyState, Eyebrow, StatCard } from '../components/ui';
import { usePageMeta } from '../hooks/usePageMeta';
import { useStoredState } from '../hooks/useStoredState';
import { classNames, percent, shortDate } from '../lib/utils';

const MODE_LABEL: Record<string, string> = {
  practice: 'Practice',
  quiz: 'Quiz',
  challenge: 'Challenge',
  daily: 'Daily',
};

export function Statistics() {
  usePageMeta(
    'Your Statistics - LogicForge',
    'See your reasoning progress: accuracy, best streak, performance by difficulty and category, and recent activity. Saved locally in your browser.',
    '/statistics',
  );

  const state = useStoredState();
  const { stats, sessions, recent } = state;
  const accuracy = percent(stats.correct, stats.total);

  if (stats.total === 0) {
    return (
      <div className="page">
        <section className="page-hero page-hero--stats">
          <div className="container">
            <Eyebrow icon="chart">Your dashboard</Eyebrow>
            <h1>Progress, not pressure.</h1>
            <p>Your statistics appear here after your first answered question. Everything stays on this device.</p>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <EmptyState
              icon="chart"
              title="No progress yet"
              description="Answer one question and your accuracy, streaks and category performance will start filling this dashboard."
              action={
                <ButtonLink to="/practice" iconRight="arrowRight">
                  Start your first session
                </ButtonLink>
              }
            />
          </div>
        </section>
      </div>
    );
  }

  const difficultyBars = DIFFICULTIES.map((difficulty) => ({
    key: difficulty.id,
    label: difficulty.label,
    total: stats.byDifficulty[difficulty.id]?.total ?? 0,
    correct: stats.byDifficulty[difficulty.id]?.correct ?? 0,
  }));

  const categoryBars = CATEGORIES.map((category) => ({
    key: category.id,
    label: category.label,
    total: stats.byCategory[category.id]?.total ?? 0,
    correct: stats.byCategory[category.id]?.correct ?? 0,
  })).filter((item) => item.total > 0);

  return (
    <div className="page">
      <section className="page-hero page-hero--stats">
        <div className="container page-hero__row">
          <div>
            <Eyebrow icon="chart">Your dashboard</Eyebrow>
            <h1>Progress, not pressure.</h1>
            <p>Accuracy, streaks and skill breakdowns from every session. Saved locally.</p>
          </div>
          <ButtonLink to="/practice" variant="dark" iconRight="arrowRight">
            New session
          </ButtonLink>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="stat-grid">
            <StatCard label="Questions attempted" value={stats.total} icon="target" />
            <StatCard label="Correct answers" value={stats.correct} icon="check" tone="mint" />
            <StatCard label="Accuracy" value={`${accuracy}%`} icon="chart" tone="sky" />
            <StatCard label="Best streak" value={stats.bestStreak} icon="flame" tone="coral" />
            <StatCard label="Total score" value={stats.score} icon="trophy" tone="amber" />
            <StatCard
              label="Current streak"
              value={stats.currentStreak}
              hint={stats.currentStreak > 0 ? 'Keep it alive' : 'One correct answer restarts it'}
              icon="bolt"
              tone="violet"
            />
          </div>

          <div className="stats-layout">
            <div className="panel">
              <div className="panel__head">
                <h2>Overall accuracy</h2>
                <span>{stats.total} answered</span>
              </div>
              <div className="accuracy-panel">
                <Donut value={accuracy} caption={`${stats.correct} of ${stats.total} correct`} tone="amber" />
                <div className="accuracy-message">
                  <strong>
                    {accuracy >= 75 ? 'Sharp reasoning' : accuracy >= 50 ? 'Solid foundation' : 'Room to grow'}
                  </strong>
                  <p>
                    {accuracy >= 75
                      ? 'Your accuracy is strong. Push to a harder difficulty or a longer set.'
                      : accuracy >= 50
                        ? 'Read every explanation, then repeat the level you just finished.'
                        : 'Start with an easier level. Understanding the steps is worth more than speed.'}
                  </p>
                  <Link to="/practice" className="text-link">
                    Practise a weak spot <Icon name="arrowRight" size={15} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel__head">
                <h2>By difficulty</h2>
                <span>Accuracy</span>
              </div>
              <BarList items={difficultyBars} emptyLabel="Not attempted" />
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <h2>Performance by category</h2>
              <span>{categoryBars.length} categories attempted</span>
            </div>
            <BarList
              items={categoryBars}
              emptyLabel="No category data yet — answer a question to see it here."
            />
          </div>

          <div className="stats-layout">
            <div className="panel">
              <div className="panel__head">
                <h2>Recent activity</h2>
                <span>Latest answers</span>
              </div>
              {recent.length === 0 ? (
                <p className="chart-empty">Answers appear here as you practise.</p>
              ) : (
                <ul className="activity-list">
                  {recent.slice(0, 8).map((answer, index) => {
                    const category = CATEGORY_MAP[answer.category];
                    const difficulty = DIFFICULTY_MAP[answer.difficulty];
                    return (
                      <li key={`${answer.at}-${index}`}>
                        <span
                          className={classNames(
                            'activity-icon',
                            answer.correct ? 'is-correct' : 'is-wrong',
                          )}
                        >
                          <Icon name={answer.correct ? 'check' : 'close'} size={15} />
                        </span>
                        <div className="activity-main">
                          <strong>{category?.label ?? answer.category}</strong>
                          <span>
                            {difficulty?.label} · {shortDate(answer.at)}
                          </span>
                        </div>
                        <span
                          className={classNames(
                            'activity-status',
                            answer.correct ? 'is-correct' : 'is-wrong',
                          )}
                        >
                          {answer.correct ? 'Correct' : 'Incorrect'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="panel">
              <div className="panel__head">
                <h2>Session history</h2>
                <span>Last {Math.min(sessions.length, 5)}</span>
              </div>
              {sessions.length === 0 ? (
                <p className="chart-empty">Completed sessions are saved here.</p>
              ) : (
                <ul className="session-list">
                  {sessions.slice(0, 5).map((session) => (
                    <li key={session.id}>
                      <div className="session-mode">
                        <Icon
                          name={
                            session.mode === 'challenge'
                              ? 'flame'
                              : session.mode === 'daily'
                                ? 'sparkle'
                                : session.mode === 'quiz'
                                  ? 'trophy'
                                  : 'target'
                          }
                          size={16}
                        />
                        {MODE_LABEL[session.mode]}
                      </div>
                      <div className="session-main">
                        <strong>
                          {session.correct}/{session.total} correct
                        </strong>
                        <span>
                          {session.difficulty === 'mixed'
                            ? 'Mixed'
                            : DIFFICULTY_MAP[session.difficulty]?.label}
                          {session.category !== 'all' && session.category in CATEGORY_MAP
                            ? ` · ${CATEGORY_MAP[session.category].label}`
                            : ''}
                          {' · '}
                          {shortDate(session.at)}
                        </span>
                      </div>
                      <span className="session-score">+{session.score}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="stats-footer">
            <p>
              <Icon name="lock" size={15} /> These statistics live in your browser only. Clearing
              site data removes them.
            </p>
            <Link to="/settings" className="text-link">
              Manage data <Icon name="arrowRight" size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
