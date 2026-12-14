import type { ReactElement } from 'react';
import type { Diagram, ShapeSpec } from '../types';

function shapePoints(sides: number, radius = 25, cx = 32, cy = 33): string {
  const points: string[] = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(' ');
}

function starPoints(): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? 27 : 12;
    const angle = (Math.PI * i) / 5 - Math.PI / 2;
    points.push(`${(32 + radius * Math.cos(angle)).toFixed(2)},${(33 + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(' ');
}

export function ShapeFigure({ shape, size = 58 }: { shape: ShapeSpec; size?: number }) {
  const color = shape.color ?? 'var(--accent)';
  const fillProps = { fill: color, fillOpacity: 0.16, stroke: color, strokeWidth: 3, strokeLinejoin: 'round' as const };
  let figure: ReactElement;
  switch (shape.kind) {
    case 'circle':
      figure = <circle cx="32" cy="33" r="25" {...fillProps} />;
      break;
    case 'square':
      figure = <rect x="8" y="9" width="48" height="48" rx="9" {...fillProps} />;
      break;
    case 'triangle':
      figure = <polygon points="32,7 57,56 7,56" {...fillProps} />;
      break;
    case 'pentagon':
      figure = <polygon points={shapePoints(5)} {...fillProps} />;
      break;
    case 'hexagon':
      figure = <polygon points={shapePoints(6)} {...fillProps} />;
      break;
    case 'diamond':
      figure = <polygon points="32,5 58,33 32,61 6,33" {...fillProps} />;
      break;
    case 'star':
    default:
      figure = <polygon points={starPoints()} {...fillProps} />;
      break;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 66"
      aria-hidden="true"
      focusable="false"
      style={{ transform: `rotate(${shape.rotation ?? 0}deg)` }}
    >
      {figure}
    </svg>
  );
}

export function DiagramView({ diagram }: { diagram: Diagram }) {
  if (diagram.kind === 'series') {
    return (
      <div className="diagram diagram--series" role="img" aria-label={diagram.items.join(', ')}>
        {diagram.items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className={`series-chip${item === '?' ? ' is-unknown' : ''}`}
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  if (diagram.kind === 'grid') {
    return (
      <figure className="diagram diagram--grid">
        <div className="number-grid" role="img" aria-label={diagram.rows.map((r) => r.join(', ')).join('; ')}>
          {diagram.rows.map((row, rowIndex) => (
            <div className="number-grid__row" key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <span
                  key={cellIndex}
                  className={`number-cell${cell === '?' ? ' is-unknown' : ''}`}
                >
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
        {diagram.caption ? <figcaption>{diagram.caption}</figcaption> : null}
      </figure>
    );
  }

  if (diagram.kind === 'shapes') {
    return (
      <div className="diagram diagram--shapes">
        {diagram.shapes.map((shape, index) => (
          <span className="shape-slot" key={index}>
            <ShapeFigure shape={shape} />
          </span>
        ))}
        {diagram.ask ? (
          <span className="shape-slot shape-slot--unknown" aria-label="Unknown next shape">
            ?
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className="diagram diagram--pattern">
      {diagram.parts.map((part, index) => (
        <div className="pattern-part" key={index}>
          <span className="pattern-part__label">{part.label}</span>
          <div className="pattern-part__shapes">
            {part.shapes.map((shape, shapeIndex) => (
              <ShapeFigure key={shapeIndex} shape={shape} size={42} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
