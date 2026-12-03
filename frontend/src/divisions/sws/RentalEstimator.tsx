import React, { useId, useState } from 'react';
import type { SWSRentalItem } from '../../data/swsData';
import { formatCurrency } from '../../utils/currency';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.floor(value) || min));

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max?: number;
  onChange: (value: number) => void;
}

const Stepper: React.FC<StepperProps> = ({ label, value, min, max, onChange }) => {
  const id = useId();
  const upperBound = max ?? Number.MAX_SAFE_INTEGER;
  return (
    <div className="sws-stepper">
      <label htmlFor={id}>{label}</label>
      <div>
        <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} onClick={() => onChange(clamp(value - 1, min, upperBound))}>−</button>
        <input id={id} type="number" inputMode="numeric" min={min} max={max} value={value} onChange={(e) => onChange(clamp(Number(e.target.value), min, upperBound))} />
        <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={() => onChange(clamp(value + 1, min, upperBound))}>+</button>
      </div>
    </div>
  );
};

/** Quantity and days estimator: rate x quantity x days, capped at stock when known. Only a guide, not a quote. */
export const RentalEstimator: React.FC<{ item: SWSRentalItem }> = ({ item }) => {
  const min = item.minOrderQuantity || 1;
  const stock = item.availableStock === null ? undefined : Math.max(min, item.availableStock);
  const [quantity, setQuantity] = useState(min);
  const [days, setDays] = useState(1);
  const total = typeof item.price === 'number' ? item.price * quantity * days : null;

  return (
    <details className="sws-estimator">
      <summary>Estimate cost</summary>
      <div className="sws-estimator__body">
        <Stepper label="Quantity" value={quantity} min={min} max={stock} onChange={setQuantity} />
        <Stepper label="Days" value={days} min={1} max={90} onChange={setDays} />
        <p role="status">
          {total !== null
            ? <>Estimate: <strong>{formatCurrency(total, 'LKR')}</strong> for {quantity} × {days} {days === 1 ? 'day' : 'days'}, before transport.</>
            : 'Request a quote for a price on this item.'}
        </p>
      </div>
    </details>
  );
};
