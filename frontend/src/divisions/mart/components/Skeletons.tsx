import React from 'react';

/** Shimmer placeholder shaped like a product card. */
export const CardSkeleton: React.FC = () => (
  <div className="mx-skel-card" aria-hidden="true">
    <div className="mx-skel" style={{ height: 144, width: 144, alignSelf: 'center' }} />
    <div className="mx-skel mx-skel-line" />
    <div className="mx-skel mx-skel-line" style={{ width: '60%' }} />
    <div className="mx-skel mx-skel-line" style={{ width: '40%' }} />
  </div>
);

export const RowSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="mx-section" role="status" aria-label="Loading products">
    <div className="mx-section-head"><div className="mx-skel" style={{ width: 180, height: 22 }} /></div>
    <hr />
    <div className="mx-row-scroll">
      {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
    </div>
  </div>
);

export const GridSkeleton: React.FC<{ count?: number }> = ({ count = 12 }) => (
  <div className="mx-grid" role="status" aria-label="Loading products">
    {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
  </div>
);
