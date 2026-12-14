import { Link } from 'react-router-dom';
import type { DifficultyMeta } from '../data/constants';
import { DifficultyDots } from './ui';
import { Icon } from './Icon';
import { classNames } from '../lib/utils';

interface Props {
  meta: DifficultyMeta;
  to?: string;
  active?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

function CardContent({ meta, active, compact }: { meta: DifficultyMeta; active?: boolean; compact?: boolean }) {
  return (
    <>
      <div className="difficulty-card__top">
        <span className="difficulty-card__tone" aria-hidden="true" />
        <span className="difficulty-card__points">{meta.points} pts</span>
      </div>
      <div className="difficulty-card__body">
        <h3>{meta.label}</h3>
        {!compact ? <p>{meta.blurb}</p> : null}
        <div className="difficulty-card__foot">
          <DifficultyDots dots={meta.dots} label={meta.label} />
          <span className="difficulty-card__go">
            {active ? 'Selected' : 'Start'}
            <Icon name={active ? 'check' : 'arrowRight'} size={15} />
          </span>
        </div>
      </div>
    </>
  );
}

export function DifficultyCard({ meta, to, active, onClick, compact }: Props) {
  const className = classNames(
    'difficulty-card',
    `tone-${meta.tone}`,
    active && 'is-active',
    compact && 'difficulty-card--compact',
  );

  if (to) {
    return (
      <Link to={to} className={className} aria-label={`${meta.label} difficulty`}>
        <CardContent meta={meta} active={active} compact={compact} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-pressed={active}
    >
      <CardContent meta={meta} active={active} compact={compact} />
    </button>
  );
}
