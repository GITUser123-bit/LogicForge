import { Link } from 'react-router-dom';
import { ButtonLink, Eyebrow, SectionHeading, StatCard } from '../components/ui';
import { Icon } from '../components/Icon';
import { DifficultyCard } from '../components/DifficultyCard';
import { CategoryCard } from '../components/CategoryCard';
import { DailyCard } from '../components/DailyCard';
import { DIFFICULTIES, CATEGORIES } from '../data/constants';
import { usePageMeta } from '../hooks/usePageMeta';
import { useStoredState } from '../hooks/useStoredState';

const FEATURES = [
  {
    icon: 'book' as const,
    title: 'Explanations that teach',
    body: 'Every answer comes with a short reason, a full step-by-step solution, and notes on why the other options fail.',
  },
  {
    icon: 'layers' as const,
    title: 'Six real difficulty levels',
    body: 'From simple patterns to multi-layer puzzles. Each level has its own question set, not a relabelled copy.',
  },
  {
    icon: 'grid' as const,
    title: 'Fifteen reasoning skills',
    body: 'Number series, codes, blood relations, spatial puzzles and more. Train one skill or mix them all.',
  },
  {
    icon: 'shield' as const,
    title: 'Private by design',
    body: 'No login, no email, no tracking. Your progress is saved in your own browser and stays there.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Pick your level',
    body: 'Choose a difficulty and a category, or let LogicForge mix everything for a balanced workout.',
    icon: 'target' as const,
  },
  {
    number: '02',
    title: 'Solve and submit',
    body: 'Work through one question at a time. Select an answer, submit, then study the reasoning.',
    icon: 'puzzle' as const,
  },
  {
    number: '03',
    title: 'Watch your logic grow',
    body: 'Accuracy, streaks and category performance are tracked locally so you can see progress over time.',
    icon: 'chart' as const,
  },
];

export function Home() {
  usePageMeta(
    'LogicForge - Challenge Your Mind with Logical Reasoning',
    'Practice logical reasoning with hundreds of puzzles, six difficulty levels and detailed step-by-step explanations. Free, with local progress tracking and no sign-up.',
    '/',
  );

  const state = useStoredState();
  const hasProgress = state.stats.total > 0;

  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden="true">
          <span className="hero__blob hero__blob--one" />
          <span className="hero__blob hero__blob--two" />
          <span className="hero__grid" />
        </div>
        <div className="container hero__inner">
          <div className="hero__copy">
            <Eyebrow icon="sparkle">Logical reasoning, sharpened daily</Eyebrow>
            <h1>
              Train your brain.
              <br />
              <span className="grad-text">Challenge your logic.</span>
            </h1>
            <p className="hero__subtitle">
              Explore logical reasoning puzzles, sharpen your thinking and discover how far your
              mind can go. Every answer teaches you why.
            </p>
            <div className="hero__actions">
              <ButtonLink to="/practice" size="lg" iconRight="arrowRight">
                Start practising
              </ButtonLink>
              <ButtonLink to="/challenges" variant="secondary" size="lg" iconLeft="flame">
                Explore challenges
              </ButtonLink>
            </div>
            <ul className="hero__points" aria-label="Highlights">
              <li>
                <Icon name="check" size={15} /> 6 difficulty levels
              </li>
              <li>
                <Icon name="check" size={15} /> 15 categories
              </li>
              <li>
                <Icon name="check" size={15} /> 1,000+ questions
              </li>
              <li>
                <Icon name="check" size={15} /> No sign-up
              </li>
            </ul>
          </div>

          <div className="hero__visual" aria-hidden="true">
            <div className="hero-stack">
              <div className="hero-card hero-card--question">
                <div className="hero-card__tag">
                  <Icon name="sequence" size={14} /> Number series
                </div>
                <p className="hero-card__question">Which number continues the series?</p>
                <div className="hero-card__series">
                  <span>2</span>
                  <span>4</span>
                  <span>8</span>
                  <span>16</span>
                  <span className="is-unknown">?</span>
                </div>
                <div className="hero-card__options">
                  <span>A · 24</span>
                  <span className="is-picked">B · 32</span>
                  <span>C · 30</span>
                </div>
              </div>

              <div className="hero-card hero-card--feedback">
                <span className="hero-check">
                  <Icon name="check" size={17} />
                </span>
                <div>
                  <strong>Correct!</strong>
                  <span>Each term is multiplied by 2: 16 × 2 = 32.</span>
                </div>
              </div>

              <div className="hero-float hero-float--streak">
                <span className="hero-float__icon">
                  <Icon name="flame" size={18} />
                </span>
                <span>
                  <strong>7</strong> streak
                </span>
              </div>

              <div className="hero-float hero-float--score">
                <span className="hero-float__icon">
                  <Icon name="trophy" size={17} />
                </span>
                <span>
                  <strong>+50</strong> points
                </span>
              </div>

              <span className="hero-deco hero-deco--one" />
              <span className="hero-deco hero-deco--two" />
              <span className="hero-deco hero-deco--three" />
            </div>
          </div>
        </div>
      </section>

      {hasProgress ? (
        <section className="section section--tight">
          <div className="container">
            <div className="progress-strip">
              <div className="progress-strip__copy">
                <Eyebrow icon="chart">Your progress</Eyebrow>
                <h2>Keep the momentum going</h2>
                <p>Your results are saved in this browser.</p>
              </div>
              <div className="progress-strip__stats">
                <StatCard label="Attempted" value={state.stats.total} icon="target" />
                <StatCard
                  label="Accuracy"
                  value={`${state.stats.total ? Math.round((state.stats.correct / state.stats.total) * 100) : 0}%`}
                  icon="chart"
                  tone="mint"
                />
                <StatCard label="Best streak" value={state.stats.bestStreak} icon="flame" tone="coral" />
              </div>
              <ButtonLink to="/statistics" variant="ghost" iconRight="arrowRight">
                View statistics
              </ButtonLink>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section" id="features">
        <div className="container">
          <SectionHeading
            eyebrow="Why LogicForge"
            title="Practice that explains itself"
            description="Most reasoning sites stop at right or wrong. LogicForge shows you the path to the answer, so the next puzzle feels easier."
          />
          <div className="feature-grid">
            {FEATURES.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-card__icon">
                  <Icon name={feature.icon} size={22} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft" id="difficulties">
        <div className="container">
          <SectionHeading
            eyebrow="Difficulty ladder"
            title="Six levels. One clear path."
            description="Each level has genuinely different questions. Climb one rung at a time or jump straight to the extreme."
          />
          <div className="difficulty-grid">
            {DIFFICULTIES.map((difficulty) => (
              <DifficultyCard
                key={difficulty.id}
                meta={difficulty}
                to={`/practice?difficulty=${difficulty.id}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="container">
          <SectionHeading
            eyebrow="Reasoning skills"
            title="Fifteen categories to master"
            description="Every category has its own question collection at every difficulty, with visual questions where they help."
          />
          <div className="category-grid category-grid--home">
            {CATEGORIES.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                to={`/practice?category=${category.id}`}
              />
            ))}
          </div>
          <div className="center-actions">
            <ButtonLink to="/categories" variant="secondary" iconRight="arrowRight">
              Explore categories
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section section--soft" id="how">
        <div className="container">
          <SectionHeading
            eyebrow="How it works"
            title="Three steps to sharper reasoning"
            description="Open the site and start playing. Nothing to install, nothing to verify, nothing to remember."
          />
          <div className="steps-grid">
            {STEPS.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-card__number">{step.number}</span>
                <span className="step-card__icon">
                  <Icon name={step.icon} size={22} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="daily">
        <div className="container">
          <DailyCard />
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <div className="cta-band__copy">
              <Eyebrow icon="bolt">Ready when you are</Eyebrow>
              <h2>Your next puzzle is waiting.</h2>
              <p>Five minutes a day is enough to build a sharper, more confident thinking habit.</p>
            </div>
            <div className="cta-band__actions">
              <ButtonLink to="/practice" variant="dark" size="lg" iconRight="arrowRight">
                Start practising
              </ButtonLink>
              <ButtonLink to="/statistics" variant="ghost" size="lg">
                See your progress
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
