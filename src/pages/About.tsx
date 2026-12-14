import { ButtonLink, Eyebrow, SectionHeading, StatCard } from '../components/ui';
import { Icon } from '../components/Icon';
import { usePageMeta } from '../hooks/usePageMeta';
import { DIFFICULTIES } from '../data/constants';

const PRINCIPLES = [
  {
    icon: 'target' as const,
    title: 'One unambiguous answer',
    body: 'Every question is written or generated with a single verified answer. Options never depend on a hidden assumption.',
  },
  {
    icon: 'book' as const,
    title: 'Reasoning before scores',
    body: 'Explanations show the steps, not just the result. Wrong options get their own explanation so you learn why they fail.',
  },
  {
    icon: 'shield' as const,
    title: 'Deterministic answer keys',
    body: 'Generated questions compute their answer from the rule at creation time. Scoring compares against that stored key, never an AI guess.',
  },
  {
    icon: 'lock' as const,
    title: 'Local and private',
    body: 'Progress is stored in your browser. There is no account, no tracking and no reason to send your practice data anywhere.',
  },
];

export function About() {
  usePageMeta(
    'About LogicForge - How the reasoning practice works',
    'Learn how LogicForge builds its question bank, verifies answers, scores sessions, protects privacy and keeps the site fast and accessible.',
    '/about',
  );

  return (
    <div className="page">
      <section className="page-hero page-hero--about">
        <div className="container">
          <Eyebrow icon="brain">About LogicForge</Eyebrow>
          <h1>Logic is a skill. Practice it.</h1>
          <p>
            LogicForge is a free reasoning practice website for anyone who wants to think more clearly.
            It is built around one belief: the explanation is as important as the answer.
          </p>
          <div className="page-hero__actions">
            <ButtonLink to="/practice" iconRight="arrowRight">
              Start practising
            </ButtonLink>
            <ButtonLink to="/challenges" variant="secondary" iconLeft="sparkle">
              Try a challenge
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div className="about-copy">
            <SectionHeading
              align="left"
              eyebrow="Why this exists"
              title="Most quiz sites tell you you are wrong."
              description="That is not enough to improve. LogicForge turns every question into a short lesson: the rule, the worked steps, and the exact reason your choice missed. The goal is to make the next puzzle easier."
            />
            <p>
              The site is open to everyone. There is no login, no signup and no email. Open the page,
              choose a level and begin. Your statistics are saved in your own browser so the dashboard
              still works after a refresh — without an account.
            </p>
            <p>
              Questions cover fifteen reasoning categories and six genuinely different difficulty
              levels. Some are handcrafted classics. Others are generated from deterministic rules,
              which lets the bank grow without losing the answer key.
            </p>
          </div>
          <div className="about-stats">
            <StatCard label="Difficulty levels" value={DIFFICULTIES.length} icon="layers" />
            <StatCard label="Reasoning categories" value={15} icon="grid" tone="mint" />
            <StatCard label="Questions in the bank" value="1,000+" icon="book" tone="sky" />
            <StatCard label="Account required" value="None" icon="lock" tone="coral" />
          </div>
        </div>
      </section>

      <section className="section section--soft" id="how">
        <div className="container">
          <SectionHeading
            eyebrow="Quality control"
            title="How the questions stay honest"
            description="Every answer is checked against a stored key. Explanations are generated from the actual rule and numbers, not swapped in from a template."
          />
          <div className="quality-grid">
            {PRINCIPLES.map((principle) => (
              <article className="quality-card" key={principle.title}>
                <span className="quality-card__icon">
                  <Icon name={principle.icon} size={21} />
                </span>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-split">
          <div className="panel">
            <div className="panel__head">
              <h2>How scoring works</h2>
              <span>Points</span>
            </div>
            <ul className="score-table">
              {DIFFICULTIES.map((difficulty) => (
                <li key={difficulty.id}>
                  <span className={`tone-dot tone-${difficulty.tone}`} aria-hidden="true" />
                  <span>{difficulty.label}</span>
                  <strong>{difficulty.points} points</strong>
                </li>
              ))}
            </ul>
            <p className="about-note">
              Challenge mode doubles each question’s points and adds a streak bonus of 5 per
              consecutive correct answer, capped at +25. Practice and quiz modes use the base points.
            </p>
          </div>

          <div className="panel">
            <div className="panel__head">
              <h2>How it is built</h2>
              <span>Under the hood</span>
            </div>
            <ul className="about-list">
              <li>
                <Icon name="code" size={17} />
                <div>
                  <strong>React + TypeScript + Vite</strong>
                  <p>A component-based front end with a separate question engine.</p>
                </div>
              </li>
              <li>
                <Icon name="layers" size={17} />
                <div>
                  <strong>Scalable question database</strong>
                  <p>Handcrafted sets and deterministic generators are kept apart from the UI.</p>
                </div>
              </li>
              <li>
                <Icon name="shield" size={17} />
                <div>
                  <strong>Local-first storage</strong>
                  <p>Progress lives in browser storage, versioned and easy to reset.</p>
                </div>
              </li>
              <li>
                <Icon name="sparkle" size={17} />
                <div>
                  <strong>AI-ready, AI-independent</strong>
                  <p>
                    The architecture can add server-side explanation services later. The core site
                    never needs a model to work.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--soft" id="accessibility">
        <div className="container">
          <SectionHeading
            eyebrow="Built for everyone"
            title="Accessible by default"
            description="Keyboard support, visible focus, readable contrast and respect for reduced motion are part of the base design."
          />
          <div className="accessibility-grid">
            <div>
              <Icon name="check" size={17} />
              <span>Keyboard navigation with number keys and Enter</span>
            </div>
            <div>
              <Icon name="check" size={17} />
              <span>Clear focus states and skip-to-content link</span>
            </div>
            <div>
              <Icon name="check" size={17} />
              <span>Correct and incorrect answers are labelled, not colour-only</span>
            </div>
            <div>
              <Icon name="check" size={17} />
              <span>Reduced-motion support and a motion setting</span>
            </div>
            <div>
              <Icon name="check" size={17} />
              <span>Large touch targets on mobile</span>
            </div>
            <div>
              <Icon name="check" size={17} />
              <span>Semantic headings and screen-reader labels</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <div className="cta-band__copy">
              <Eyebrow icon="mail">Questions or feedback?</Eyebrow>
              <h2>Tell us what would help.</h2>
              <p>
                Found a question that could be clearer? We welcome corrections and ideas. Feedback
                goes through GitHub, so you need a free GitHub account.
              </p>
            </div>
            <div className="cta-band__actions">
              <a
                href="https://github.com/GITUser123-bit/LogicForge/issues"
                className="btn btn--dark btn--lg"
                target="_blank"
                rel="noopener noreferrer"
              >
                Send feedback on GitHub
                <Icon name="arrowRight" size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
