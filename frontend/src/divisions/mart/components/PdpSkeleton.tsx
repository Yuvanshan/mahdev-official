import React from 'react';

/** Placeholder shown while the catalogue loads and the product is not yet known. */
export const Skeleton: React.FC = () => (
  <div className="mx-pdp-page" role="status" aria-label="Loading product">
    <div className="mx-pdp" aria-hidden="true">
      <div className="mx-gallery"><div className="mx-skel" style={{ width: '100%', height: 420 }} /></div>
      <div className="mx-info">
        <div className="mx-skel" style={{ height: 24, width: '70%' }} />
        <div className="mx-skel" style={{ height: 16, width: '30%' }} />
        <div className="mx-skel" style={{ height: 32, width: '40%' }} />
        <div className="mx-skel" style={{ height: 90 }} />
      </div>
    </div>
  </div>
);
