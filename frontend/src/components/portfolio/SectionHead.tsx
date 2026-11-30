import React from 'react';

interface SectionHeadProps {
  eyebrow: string;
  title: string;
  id?: string;
  description?: string;
  align?: 'center' | 'left';
}

// Eyebrow, serif heading and optional lede; shared by every section of the main site.
export const SectionHead: React.FC<SectionHeadProps> = ({ eyebrow, title, id, description, align = 'center' }) => (
  <div className={`mw-head ${align === 'center' ? 'mw-head--center' : ''}`}>
    <span className="mw-eyebrow">{eyebrow}</span>
    <h2 id={id} className="mw-h2">{title}</h2>
    {description && <p className="mw-muted">{description}</p>}
  </div>
);
