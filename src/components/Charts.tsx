import type { ReactNode } from 'react';
import { classNames } from '../lib/utils';

export function Donut({
  value,
  caption,
  size = 168,
  tone = 'amber',
}: {
  value: number;
  caption?: ReactNode;
  size?: number;
  tone?: 'amber' | 'mint' | 'sky';
}) {
  const pct = Math.max(0, Math.min(100, value));
  const stroke = Math.max(10, Math.round(size * 0.09));
  const radius = size / 2 - stroke;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);
  return (
    <div className={classNames('donut', `donut--${tone}`)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className="donut__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className="donut__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="donut__center">
        <strong>{pct}%</strong>
        {caption ? <span>{caption}</span> : null}
      </div>
    </div>
  );
}

export interface BarItem {
  key: string;
  label: string;
  total: number;
  correct: number;
  hint?: string;
}

export function BarList({ items, emptyLabel = 'No attempts yet' }: { items: BarItem[]; emptyLabel?: string }) {
  if (items.length === 0) return <p className="chart-empty">{emptyLabel}</p>;
  return (
    <div className="bar-list">
      {items.map((item) => {
        const pct = item.total === 0 ? 0 : Math.round((item.correct / item.total) * 100);
        return (
          <div className="bar-row" key={item.key}>
            <div className="bar-row__top">
              <span className="bar-row__label">{item.label}</span>
              <span className="bar-row__value">
                {item.total === 0 ? '—' : `${pct}%`}
                {item.hint ? <em>{item.hint}</em> : null}
              </span>
            </div>
            <div className="bar" aria-hidden="true">
              <span className="bar__fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="bar-row__bottom">
              {item.total === 0 ? emptyLabel : `${item.correct} correct of ${item.total} attempted`}
            </div>
          </div>
        );
      })}
    </div>
  );
}
