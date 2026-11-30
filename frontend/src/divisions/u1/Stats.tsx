import React from 'react';
import { useCountUp, useInView } from './hooks';
import { parseStat } from './motion';

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const [ref, seen] = useInView<HTMLDivElement>(30);
  const stat = parseStat(value);
  const current = useCountUp(stat.target, seen);
  const shown = stat.target === null ? value : `${stat.prefix}${current.toLocaleString('en-US', { minimumFractionDigits: stat.decimals, maximumFractionDigits: stat.decimals })}${stat.suffix}`;
  return (
    <div className="u1-stat" ref={ref}>
      {/* The final value is announced once; the animated digits are hidden from screen readers. */}
      <span className="u1-sr">{value}</span>
      <span className="u1-stat__n" aria-hidden="true">{shown}</span>
      <span className="u1-stat__l">{label}</span>
    </div>
  );
};

/** Row of counters on the surface band; each counts up once, 1.4s, when it scrolls into view. */
export const Stats: React.FC<{ items: ReadonlyArray<{ label: string; value: string }> }> = ({ items }) => {
  if (items.length === 0) return null;
  return (
    <section className="u1-band u1-stats" aria-label="Studio achievements">
      <div className="u1-bleed">
        <div className="u1-stats__grid" style={{ '--u1-cols': items.length } as React.CSSProperties}>
          {items.map((item) => (
            <Stat key={item.label} label={item.label} value={item.value} />
          ))}
        </div>
      </div>
    </section>
  );
};
