import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  action?: { label: string; onClick: () => void };
}

/** Centred empty message with an optional blue button. */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, hint, action }) => (
  <div className="mx-empty" role="status">
    <div className="mx-empty-ico" aria-hidden="true">{icon}</div>
    <h2>{title}</h2>
    {hint && <p>{hint}</p>}
    {action && <button type="button" className="mx-btn mx-btn--blue" onClick={action.onClick}>{action.label}</button>}
  </div>
);
