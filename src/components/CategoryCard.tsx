import { Link } from 'react-router-dom';
import type { CategoryMeta } from '../data/constants';
import { Icon, type IconName } from './Icon';
import { classNames } from '../lib/utils';

interface Props {
  category: CategoryMeta;
  to?: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

function Content({
  category,
  count,
  active,
  compact,
}: {
  category: CategoryMeta;
  count?: number;
  active?: boolean;
  compact?: boolean;
}) {
  return (
    <>
      <span className={classNames('category-card__icon', active && 'is-active')}>
        <Icon name={category.icon as IconName} size={21} />
      </span>
      <span className="category-card__body">
        <span className="category-card__title">{category.label}</span>
        {!compact ? <span className="category-card__desc">{category.description}</span> : null}
        <span className="category-card__foot">
          {typeof count === 'number' ? (
            <span className="category-card__count">{count} questions</span>
          ) : (
            <span className="category-card__count">Practise</span>
          )}
          <span className="category-card__arrow">
            <Icon name={active ? 'check' : 'arrowRight'} size={15} />
          </span>
        </span>
      </span>
    </>
  );
}

export function CategoryCard({ category, to, count, active, onClick, compact }: Props) {
  const className = classNames('category-card', active && 'is-active', compact && 'is-compact');
  if (to) {
    return (
      <Link to={to} className={className} aria-label={`Practise ${category.label}`}>
        <Content category={category} count={count} active={active} compact={compact} />
      </Link>
    );
  }
  return (
    <button type="button" className={className} onClick={onClick} aria-pressed={active}>
      <Content category={category} count={count} active={active} compact={compact} />
    </button>
  );
}
