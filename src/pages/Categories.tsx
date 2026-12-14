import { useMemo, useState } from 'react';
import type { Difficulty } from '../types';
import { CATEGORIES, DIFFICULTIES } from '../data/constants';
import { getAvailability } from '../data/index';
import { CategoryCard } from '../components/CategoryCard';
import { Icon } from '../components/Icon';
import { ButtonLink, Eyebrow } from '../components/ui';
import { usePageMeta } from '../hooks/usePageMeta';
import { classNames } from '../lib/utils';

export function Categories() {
  usePageMeta(
    'Reasoning Categories - LogicForge',
    'Explore fifteen logical reasoning categories: number series, coding, blood relations, spatial reasoning, advanced puzzles and more, across six difficulty levels.',
    '/categories',
  );

  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const availability = useMemo(() => getAvailability(difficulty), [difficulty]);
  const selected = DIFFICULTIES.find((d) => d.id === difficulty);

  return (
    <div className="page">
      <section className="page-hero page-hero--categories">
        <div className="container">
          <Eyebrow icon="grid">Question library</Eyebrow>
          <h1>Fifteen ways to reason.</h1>
          <p>
            Every category has a dedicated collection at every level. Focus on a weak spot or explore
            something new — the explanations do the teaching.
          </p>
          <div className="difficulty-tabs" role="tablist" aria-label="Choose a difficulty">
            {DIFFICULTIES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={difficulty === item.id}
                className={classNames('difficulty-tab', `tone-${item.tone}`, difficulty === item.id && 'is-active')}
                onClick={() => setDifficulty(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="categories-summary">
            <div>
              <span className="categories-summary__label">Showing</span>
              <h2>{selected?.label} questions</h2>
              <p>
                {availability.total} questions across {CATEGORIES.length} categories at this level.
              </p>
            </div>
            <div className="categories-summary__actions">
              <ButtonLink
                to={`/practice?difficulty=${difficulty}`}
                iconRight="arrowRight"
                variant="primary"
              >
                Practise all categories
              </ButtonLink>
              <ButtonLink
                to={`/quiz?mode=quiz&difficulty=${difficulty}&category=all&length=10`}
                variant="secondary"
              >
                Take a 10 question quiz
              </ButtonLink>
            </div>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                count={availability.byCategory[category.id]}
                to={`/practice?difficulty=${difficulty}&category=${category.id}`}
              />
            ))}
          </div>

          <div className="category-note">
            <Icon name="info" size={16} />
            Some visual categories (spatial reasoning and advanced puzzles) have a smaller handcrafted
            set at each level. Your session uses every available question and tells you the count before
            you start.
          </div>
        </div>
      </section>
    </div>
  );
}
