import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Eyebrow, ProgressBar } from '../components/ui';
import { Icon, type IconName } from '../components/Icon';
import { DifficultyCard } from '../components/DifficultyCard';
import { DIFFICULTIES, CATEGORIES, CATEGORY_MAP, QUIZ_LENGTHS, TIMER_SECONDS } from '../data/constants';
import type { CategoryId, Difficulty, QuizMode, TimerChoice } from '../types';
import { getAvailability } from '../data/index';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSettings } from '../hooks/useSettings';
import { classNames } from '../lib/utils';

const MODES: Array<{
  id: QuizMode;
  label: string;
  icon: IconName;
  description: string;
}> = [
  {
    id: 'practice',
    label: 'Practice',
    icon: 'target',
    description: 'No time pressure. Detailed explanations after every answer, then start a new set whenever you like.',
  },
  {
    id: 'quiz',
    label: 'Quiz',
    icon: 'trophy',
    description: 'A scored set with a results screen. Add an optional timer if you want extra focus.',
  },
  {
    id: 'challenge',
    label: 'Challenge',
    icon: 'flame',
    description: 'Streak scoring. The difficulty rises every four questions, so the set gets harder as you go.',
  },
];

const isDifficulty = (value: string | null): value is Difficulty =>
  DIFFICULTIES.some((d) => d.id === value);

const isCategory = (value: string | null): value is CategoryId =>
  CATEGORIES.some((c) => c.id === value);

const isMode = (value: string | null): value is QuizMode =>
  value === 'practice' || value === 'quiz' || value === 'challenge';

const isTimer = (value: string | null): value is TimerChoice =>
  value === 'off' || value === 'relaxed' || value === 'standard' || value === 'fast';

export function Practice() {
  usePageMeta(
    'Practice Logical Reasoning - LogicForge',
    'Build a reasoning session: choose a difficulty, a category and a length. Practice freely, take a scored quiz or start a streak challenge.',
    '/practice',
  );
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [mode, setMode] = useState<QuizMode>(() => {
    const value = params.get('mode');
    return isMode(value) ? value : 'practice';
  });
  const [difficulty, setDifficulty] = useState<Difficulty>(() => {
    const value = params.get('difficulty');
    return isDifficulty(value) ? value : 'medium';
  });
  const [category, setCategory] = useState<CategoryId | 'all'>(() => {
    const value = params.get('category');
    return isCategory(value) ? value : 'all';
  });
  const [length, setLength] = useState<number>(10);
  const [timer, setTimer] = useState<TimerChoice>(settings.timer);

  const availability = useMemo(() => getAvailability(difficulty), [difficulty]);
  const available =
    category === 'all' ? availability.total : availability.byCategory[category];
  const effectiveLength = Math.min(length, available);
  const shortSet = available < length;

  const selectedCategory = category === 'all' ? null : CATEGORY_MAP[category];
  const selectedDifficulty = DIFFICULTIES.find((d) => d.id === difficulty);

  const start = () => {
    navigate(
      `/quiz?mode=${mode}&difficulty=${difficulty}&category=${category}&length=${length}&timer=${timer}`,
    );
  };

  return (
    <div className="page">
      <section className="page-hero page-hero--practice">
        <div className="container">
          <Eyebrow icon="bolt">Build your session</Eyebrow>
          <h1>Practise with intent.</h1>
          <p>
            Choose how you want to train. Every mode gives you full explanations — the difference is
            pressure, scoring and how the questions progress.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container practice-layout">
          <div className="practice-main">
            <div className="setup-block">
              <div className="setup-block__head">
                <span className="setup-step">1</span>
                <div>
                  <h2>Choose a mode</h2>
                  <p>Practice freely, test yourself, or chase a streak.</p>
                </div>
              </div>
              <div className="mode-grid" role="radiogroup" aria-label="Quiz mode">
                {MODES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === item.id}
                    className={classNames('mode-card', mode === item.id && 'is-active')}
                    onClick={() => setMode(item.id)}
                  >
                    <span className="mode-card__icon">
                      <Icon name={item.icon} size={21} />
                    </span>
                    <span className="mode-card__body">
                      <span className="mode-card__title">{item.label}</span>
                      <span className="mode-card__desc">{item.description}</span>
                    </span>
                    <span className="mode-card__check">
                      <Icon name={mode === item.id ? 'check' : 'arrowRight'} size={16} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="setup-block">
              <div className="setup-block__head">
                <span className="setup-step">2</span>
                <div>
                  <h2>Pick a difficulty</h2>
                  <p>Each level has its own questions and explanations.</p>
                </div>
              </div>
              <div className="difficulty-grid difficulty-grid--practice">
                {DIFFICULTIES.map((item) => (
                  <DifficultyCard
                    key={item.id}
                    meta={item}
                    compact
                    active={difficulty === item.id}
                    onClick={() => setDifficulty(item.id)}
                  />
                ))}
              </div>
            </div>

            <div className="setup-block">
              <div className="setup-block__head">
                <span className="setup-step">3</span>
                <div>
                  <h2>Select a category</h2>
                  <p>Focus on one skill or include every category.</p>
                </div>
              </div>
              <div className="category-picker" role="radiogroup" aria-label="Question category">
                <button
                  type="button"
                  role="radio"
                  aria-checked={category === 'all'}
                  className={classNames('category-chip', category === 'all' && 'is-active')}
                  onClick={() => setCategory('all')}
                >
                  <span className="category-chip__icon">
                    <Icon name="layers" size={18} />
                  </span>
                  <span>
                    <strong>All categories</strong>
                    <em>{availability.total} questions</em>
                  </span>
                  <Icon name={category === 'all' ? 'check' : 'arrowRight'} size={15} />
                </button>
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={category === item.id}
                    className={classNames('category-chip', category === item.id && 'is-active')}
                    onClick={() => setCategory(item.id)}
                  >
                    <span className="category-chip__icon">
                      <Icon name={item.icon as IconName} size={18} />
                    </span>
                    <span>
                      <strong>{item.label}</strong>
                      <em>{availability.byCategory[item.id]} questions</em>
                    </span>
                    <Icon name={category === item.id ? 'check' : 'arrowRight'} size={15} />
                  </button>
                ))}
              </div>
            </div>

            <div className="setup-block">
              <div className="setup-block__head">
                <span className="setup-step">4</span>
                <div>
                  <h2>Set the session</h2>
                  <p>Choose a length and whether to use a timer.</p>
                </div>
              </div>
              <div className="setup-options">
                <div className="field">
                  <span className="field__label">Questions</span>
                  <div className="segmented" role="radiogroup" aria-label="Number of questions">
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
                <div className="field">
                  <span className="field__label">Timer</span>
                  <div className="segmented segmented--wide" role="radiogroup" aria-label="Timer">
                    {(['off', 'relaxed', 'standard', 'fast'] as TimerChoice[]).map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={timer === value}
                        className={classNames('segmented__item', timer === value && 'is-active')}
                        onClick={() => setTimer(value)}
                      >
                        {value === 'off' ? 'Off' : `${TIMER_SECONDS[value]}s`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <p className="setup-note">
                <Icon name="info" size={15} />
                {timer === 'off'
                  ? 'No timer: take as long as you need.'
                  : `A ${TIMER_SECONDS[timer]}-second limit applies to each question. Running out counts as an unanswered question.`}
              </p>
            </div>
          </div>

          <aside className="practice-summary" aria-label="Session summary">
            <div className="summary-card">
              <span className="summary-card__label">Your session</span>
              <div className="summary-card__mode">
                <Icon name={MODES.find((m) => m.id === mode)?.icon ?? 'play'} size={18} />
                {MODES.find((m) => m.id === mode)?.label} mode
              </div>
              <dl className="summary-list">
                <div>
                  <dt>Difficulty</dt>
                  <dd>{selectedDifficulty?.label}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{selectedCategory ? selectedCategory.label : 'All categories'}</dd>
                </div>
                <div>
                  <dt>Questions</dt>
                  <dd>
                    {effectiveLength}
                    {shortSet ? ` of ${length} available` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Timer</dt>
                  <dd>{timer === 'off' ? 'Off' : `${TIMER_SECONDS[timer]}s per question`}</dd>
                </div>
              </dl>
              {shortSet ? (
                <p className="summary-warning">
                  <Icon name="info" size={15} /> This category has {available} question
                  {available === 1 ? '' : 's'} at this level. Your session will use all of them.
                </p>
              ) : null}
              <ProgressBar
                value={effectiveLength}
                max={20}
                label="Session length"
                hint={`${available} in pool`}
              />
              <Button size="lg" block onClick={start} disabled={available === 0} iconRight="arrowRight">
                {mode === 'quiz' ? 'Start quiz' : mode === 'challenge' ? 'Start challenge' : 'Start practising'}
              </Button>
              {mode === 'challenge' ? (
                <p className="summary-note">
                  <Icon name="flame" size={15} /> Difficulty rises every 4 questions. A wrong answer
                  resets your streak.
                </p>
              ) : null}
              <p className="summary-privacy">
                <Icon name="lock" size={14} /> Progress is saved only in this browser.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
