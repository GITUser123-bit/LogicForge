import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { CategoryId, Difficulty, Question, QuizMode, TimerChoice } from '../types';
import { CATEGORY_MAP, DIFFICULTIES, DIFFICULTY_MAP, QUIZ_LENGTHS, TIMER_SECONDS } from '../data/constants';
import { getDailyQuestions, todayKey } from '../lib/daily';
import { selectQuizQuestions, type QuizConfig, type SessionAnswer } from '../lib/quiz';
import { computeResults, buildSessionRecord, type QuizResults } from '../lib/scoring';
import {
  addScore,
  recordAnswer,
  recordSession,
  recordDaily,
  UPDATE_EVENT,
} from '../lib/storage';
import { playCorrect, playFinish, playIncorrect } from '../lib/sound';
import { formatClock } from '../lib/utils';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSettings } from '../hooks/useSettings';
import { useStoredState } from '../hooks/useStoredState';
import { QuestionCard } from '../components/QuestionCard';
import { Results } from '../components/Results';
import { ConfirmDialog, ButtonLink, ProgressBar } from '../components/ui';
import { Icon } from '../components/Icon';

const MODE_LABEL: Record<QuizMode, string> = {
  practice: 'Practice',
  quiz: 'Quiz',
  challenge: 'Challenge',
  daily: 'Daily challenge',
};

const isMode = (value: string | null): value is QuizMode =>
  value === 'practice' || value === 'quiz' || value === 'challenge' || value === 'daily';

const isDifficulty = (value: string | null): value is Difficulty =>
  DIFFICULTIES.some((d) => d.id === value);

const isCategory = (value: string | null): value is CategoryId =>
  !!value && value in CATEGORY_MAP;

const isTimer = (value: string | null): value is TimerChoice =>
  value === 'off' || value === 'relaxed' || value === 'standard' || value === 'fast';

export function QuizPage() {
  usePageMeta(
    'Reasoning Quiz - LogicForge',
    'Solve logical reasoning questions with instant feedback, detailed explanations and saved progress.',
    '/quiz',
  );

  const [params] = useSearchParams();
  const { settings } = useSettings();
  const key = params.toString();

  const mode: QuizMode = isMode(params.get('mode')) ? (params.get('mode') as QuizMode) : 'practice';
  const difficulty: Difficulty = isDifficulty(params.get('difficulty'))
    ? (params.get('difficulty') as Difficulty)
    : 'medium';
  const category: CategoryId | 'all' = isCategory(params.get('category'))
    ? (params.get('category') as CategoryId)
    : 'all';
  const lengthParam = Number(params.get('length'));
  const length = QUIZ_LENGTHS.includes(lengthParam as (typeof QUIZ_LENGTHS)[number])
    ? lengthParam
    : 10;
  const timer: TimerChoice = isTimer(params.get('timer')) ? (params.get('timer') as TimerChoice) : settings.timer;

  const config = useMemo<QuizConfig>(
    () => ({
      mode,
      difficulty,
      category,
      length: mode === 'daily' ? 5 : length,
      timer: mode === 'daily' ? 'off' : timer,
    }),
    [mode, difficulty, category, length, timer],
  );

  return <QuizRunner key={key} config={config} />;
}

function QuizRunner({ config }: { config: QuizConfig }) {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const stored = useStoredState();
  const dailyKey = todayKey();
  const isDaily = config.mode === 'daily';
  const mode = config.mode;

  const buildQuestions = useCallback(
    () => (isDaily ? getDailyQuestions(dailyKey) : selectQuizQuestions(config)),
    [config, isDaily, dailyKey],
  );

  const [questions, setQuestions] = useState<Question[]>(() => buildQuestions());
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [answers, setAnswers] = useState<SessionAnswer[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [results, setResults] = useState<QuizResults | null>(null);
  const [questionStart, setQuestionStart] = useState(() => Date.now());
  const [remaining, setRemaining] = useState<number | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const startRef = useRef(Date.now());
  const savedRef = useRef(false);

  const question = questions[index];
  const timerSeconds = config.timer === 'off' ? null : TIMER_SECONDS[config.timer];
  const total = questions.length;
  const difficultyLabel =
    mode === 'daily' || mode === 'challenge' ? 'Mixed difficulty' : DIFFICULTY_MAP[config.difficulty].label;
  const categoryLabel =
    config.category === 'all' ? 'All categories' : CATEGORY_MAP[config.category].label;

  const submit = useCallback(
    (choice: number | null, timeout = false) => {
      if (!question || submitted || finished) return;
      const correct = choice !== null && choice === question.answerIndex;
      const answer: SessionAnswer = {
        questionId: question.id,
        selectedIndex: choice,
        correct,
        timedOut: timeout,
        timeMs: Date.now() - questionStart,
      };
      setSelected(choice);
      setSubmitted(true);
      setTimedOut(timeout);
      setAnswers((prev) => {
        const next = [...prev];
        next[index] = answer;
        return next;
      });
      setStreak((prev) => {
        const nextStreak = correct ? prev + 1 : 0;
        setBestStreak((best) => Math.max(best, nextStreak));
        return nextStreak;
      });
      recordAnswer({
        questionId: question.id,
        difficulty: question.difficulty,
        category: question.category,
        correct,
      });
      if (correct) playCorrect(settings.sound);
      else playIncorrect(settings.sound);
    },
    [question, submitted, finished, questionStart, index, settings.sound],
  );

  const finish = useCallback(() => {
    if (savedRef.current) return;
    savedRef.current = true;
    const elapsed = Date.now() - startRef.current;
    const computed = computeResults(questions, answers, mode, elapsed);
    setResults(computed);
    setFinished(true);
    addScore(computed.score);
    recordSession(
      buildSessionRecord({
        mode,
        difficulty: mode === 'daily' || mode === 'challenge' ? 'mixed' : config.difficulty,
        category: config.category,
        results: computed,
      }),
    );
    if (isDaily) {
      recordDaily(dailyKey, {
        completed: true,
        correct: computed.correct,
        total: computed.total,
        score: computed.score,
        accuracy: computed.accuracy,
        at: Date.now(),
      });
    }
    playFinish(settings.sound);
    window.scrollTo(0, 0);
  }, [answers, questions, mode, config, isDaily, dailyKey, settings.sound]);

  const next = useCallback(() => {
    if (!submitted) return;
    if (index + 1 >= questions.length) {
      finish();
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setSubmitted(false);
    setTimedOut(false);
    setQuestionStart(Date.now());
  }, [submitted, index, questions.length, finish]);

  const restart = useCallback(() => {
    if (isDaily) {
      navigate('/challenges');
      return;
    }
    const fresh = selectQuizQuestions(config);
    savedRef.current = false;
    startRef.current = Date.now();
    setQuestions(fresh);
    setIndex(0);
    setSelected(null);
    setSubmitted(false);
    setTimedOut(false);
    setAnswers([]);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
    setResults(null);
    setQuestionStart(Date.now());
    setRemaining(config.timer === 'off' ? null : TIMER_SECONDS[config.timer]);
    window.scrollTo(0, 0);
  }, [isDaily, navigate, config]);

  // Per-question countdown.
  useEffect(() => {
    if (timerSeconds === null || finished || submitted || !question) {
      setRemaining(timerSeconds);
      return;
    }
    setRemaining(timerSeconds);
    const started = Date.now();
    const interval = window.setInterval(() => {
      const left = timerSeconds - (Date.now() - started) / 1000;
      if (left <= 0) {
        window.clearInterval(interval);
        setRemaining(0);
        submit(null, true);
      } else {
        setRemaining(left);
      }
    }, 200);
    return () => window.clearInterval(interval);
  }, [index, submitted, finished, timerSeconds, question, submit]);

  // Keyboard support: numbers or letters choose, Enter submits or continues.
  useEffect(() => {
    if (finished) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (!submitted) {
        const number = Number(event.key);
        if (Number.isInteger(number) && number >= 1 && number <= (question?.options.length ?? 0)) {
          setSelected(number - 1);
          return;
        }
        if (/^[a-eA-E]$/.test(event.key)) {
          const letterIndex = event.key.toLowerCase().charCodeAt(0) - 97;
          if (letterIndex < (question?.options.length ?? 0)) setSelected(letterIndex);
          return;
        }
        if (event.key === 'Enter' && selected !== null) {
          event.preventDefault();
          submit(selected);
        }
      } else if (event.key === 'Enter') {
        event.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, submitted, selected, question, submit, next]);

  // Keep the daily completion state fresh when the challenge is finished.
  useEffect(() => {
    if (isDaily) window.dispatchEvent(new Event(UPDATE_EVENT));
  }, [isDaily]);

  if (isDaily && stored.daily[dailyKey]?.completed && !finished) {
    const result = stored.daily[dailyKey];
    return (
      <div className="page">
        <section className="section">
          <div className="container">
            <div className="completed-panel">
              <span className="completed-panel__icon">
                <Icon name="check" size={34} />
              </span>
              <h1>Today’s challenge is complete</h1>
              <p>
                You scored {result.correct} out of {result.total} with {result.accuracy}% accuracy.
                A new daily challenge arrives tomorrow.
              </p>
              <div className="completed-panel__actions">
                <ButtonLink to="/challenges" iconRight="arrowRight">
                  Back to challenges
                </ButtonLink>
                <ButtonLink to="/practice" variant="secondary">
                  Keep practising
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="page">
        <section className="section">
          <div className="container">
            <div className="completed-panel">
              <span className="completed-panel__icon">
                <Icon name="info" size={32} />
              </span>
              <h1>No questions available</h1>
              <p>This combination has no questions yet. Choose a different category or difficulty.</p>
              <ButtonLink to="/practice" iconRight="arrowRight">
                Back to practice setup
              </ButtonLink>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (finished && results) {
    return (
      <div className="page">
        <div className="container">
          <Results
            results={results}
            mode={mode}
            difficultyLabel={difficultyLabel}
            categoryLabel={categoryLabel}
            onRetry={restart}
            hideRetry={isDaily}
            onPracticeMore={mode === 'practice' ? restart : undefined}
            retryLabel={mode === 'practice' ? 'New set' : 'Try again'}
          />
        </div>
      </div>
    );
  }

  const progress = index + (submitted ? 1 : 0);
  const timerDanger = remaining !== null && remaining <= 10;

  return (
    <div className="page quiz-page">
      <div className="container quiz-container">
        <div className="quiz-topbar">
          <button
            type="button"
            className="back-link"
            onClick={() => setExitOpen(true)}
          >
            <Icon name="close" size={17} />
            Exit session
          </button>
          <div className="quiz-badges">
            <span className="mode-pill">
              <Icon name={mode === 'challenge' ? 'flame' : mode === 'daily' ? 'sparkle' : 'target'} size={14} />
              {MODE_LABEL[mode]}
            </span>
            <span className="difficulty-pill">
              {mode === 'challenge' || mode === 'daily'
                ? 'Mixed'
                : DIFFICULTY_MAP[config.difficulty].label}
            </span>
            <span className="category-pill">{categoryLabel}</span>
          </div>
        </div>

        <div className="quiz-hud">
          <div className="quiz-hud__progress">
            <ProgressBar
              value={progress}
              max={total}
              label={`Question ${index + 1} of ${total}`}
              hint={`${Math.round((progress / total) * 100)}% complete`}
            />
          </div>
          <div className="quiz-hud__stats">
            {streak > 0 ? (
              <span className="streak-pill" aria-label={`Current streak ${streak}`}>
                <Icon name="flame" size={16} />
                {streak}
              </span>
            ) : null}
            {remaining !== null ? (
              <span className={`timer-pill${timerDanger ? ' is-danger' : ''}`} aria-live="off">
                <Icon name="clock" size={16} />
                {formatClock(remaining * 1000)}
              </span>
            ) : null}
          </div>
        </div>

        <QuestionCard
          key={`${question.id}-${index}`}
          question={question}
          selected={selected}
          submitted={submitted}
          timedOut={timedOut}
          isLast={index + 1 >= total}
          onSelect={(value) => {
            if (!submitted) setSelected(value);
          }}
          onSubmit={() => submit(selected)}
          onNext={next}
        />

        <div className="quiz-footer">
          {mode === 'practice' ? (
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                if (answers.length === 0) navigate('/practice');
                else setEndOpen(true);
              }}
            >
              End this practice session
            </button>
          ) : (
            <span className="quiz-footer__note">
              <Icon name="lock" size={14} /> Progress is saved after every answer.
            </span>
          )}
          <Link to="/practice" className="text-link">
            Change settings <Icon name="arrowRight" size={15} />
          </Link>
        </div>
      </div>

      <ConfirmDialog
        open={exitOpen}
        title="Leave this session?"
        description="Your answered questions are already saved to your statistics. This session will not appear in your history."
        confirmLabel="Leave"
        onCancel={() => setExitOpen(false)}
        onConfirm={() => {
          setExitOpen(false);
          navigate(mode === 'daily' ? '/challenges' : '/practice');
        }}
      />

      <ConfirmDialog
        open={endOpen}
        title="End this practice session?"
        description="You will see a results screen for the questions you have answered so far."
        confirmLabel="End and see results"
        onCancel={() => setEndOpen(false)}
        onConfirm={() => {
          setEndOpen(false);
          finish();
        }}
      />
    </div>
  );
}
