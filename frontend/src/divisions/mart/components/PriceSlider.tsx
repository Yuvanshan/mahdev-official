import React, { useState } from 'react';
import { formatLKR } from '../../../utils/currency';

interface Bounds { min: number; max: number }

interface PriceSliderProps {
  bounds: Bounds;
  min: number | null;
  max: number | null;
  onCommit: (min: number | null, max: number | null) => void;
}

/** Dual-handle price slider with value boxes; the URL only changes when the visitor lets go of a handle. */
export const PriceSlider: React.FC<PriceSliderProps> = ({ bounds, min, max, onCommit }) => {
  const [draft, setDraft] = useState<[number, number]>([min ?? bounds.min, max ?? bounds.max]);
  const step = Math.max(1, Math.round((bounds.max - bounds.min) / 100));
  const span = bounds.max - bounds.min;
  const pct = (v: number) => ((v - bounds.min) / span) * 100;
  const commit = () => onCommit(draft[0] <= bounds.min ? null : draft[0], draft[1] >= bounds.max ? null : draft[1]);
  const release = { onPointerUp: commit, onKeyUp: commit, onBlur: commit };

  return (
    <div className="mx-price-filter">
      <div className="mx-range">
        <span className="mx-range-rail" />
        <span className="mx-range-fill" style={{ left: `${pct(draft[0])}%`, width: `${pct(draft[1]) - pct(draft[0])}%` }} />
        <input
          type="range" aria-label="Minimum price" min={bounds.min} max={bounds.max} step={step} value={draft[0]}
          onChange={(e) => setDraft([Math.min(Number(e.target.value), draft[1]), draft[1]])} {...release}
        />
        <input
          type="range" aria-label="Maximum price" min={bounds.min} max={bounds.max} step={step} value={draft[1]}
          onChange={(e) => setDraft([draft[0], Math.max(Number(e.target.value), draft[0])])} {...release}
        />
      </div>
      <div className="mx-range-vals" aria-live="polite">
        <span>{formatLKR(draft[0])}</span>
        <b>to</b>
        <span>{formatLKR(draft[1])}</span>
      </div>
    </div>
  );
};
