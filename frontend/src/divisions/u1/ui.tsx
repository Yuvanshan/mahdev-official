import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useInView } from './hooks';

/** Rises 16px and fades in the first time it is 40px inside the viewport (reference whileInView). */
export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'article' | 'section';
}> = ({ children, delay = 0, className = '', as: Tag = 'div' }) => {
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={`u1-reveal ${seen ? 'is-in' : ''} ${className}`.trim()}
      style={{ '--u1-delay': `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
};

/** Optional eyebrow plus an uppercase section heading. */
export const SectionTitle: React.FC<{ id?: string; eyebrow?: string; children: React.ReactNode; centered?: boolean }> = ({
  id,
  eyebrow,
  children,
  centered,
}) => (
  <Reveal className={centered ? 'u1-center' : undefined}>
    {eyebrow && (
      <span className="u1-eyebrow">
        <span>{eyebrow}</span>
      </span>
    )}
    <h2 id={id} className="u1-h2">{children}</h2>
  </Reveal>
);

interface PillProps {
  label: string;
  tone?: 'ink' | 'light';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
}

/** Pill button with the reference's swapping arrow. Renders a link when `href` is given. */
export const Pill: React.FC<PillProps> = ({ label, tone = 'ink', size = 'md', href, onClick, type = 'button', disabled }) => {
  const className = `u1-pill u1-pill--${tone} u1-pill--${size}`;
  const inner = (
    <>
      <span>{label}</span>
      <span className="u1-pill__dot" aria-hidden="true">
        <ArrowRight />
        <ArrowRight />
      </span>
    </>
  );
  return href ? (
    <a className={className} href={href}>{inner}</a>
  ) : (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>{inner}</button>
  );
};

/** Loading placeholder that keeps the layout from jumping. */
export const CardsSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="u1-cards" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="u1-skeleton" />
    ))}
  </div>
);

/** Error and empty messages, announced to screen readers. */
export const StateMessage: React.FC<{ message: string; onRetry?: () => void; tone?: 'error' | 'empty' }> = ({
  message,
  onRetry,
  tone = 'empty',
}) => (
  <div className="u1-state" role={tone === 'error' ? 'alert' : 'status'}>
    <p>{message}</p>
    {onRetry && <Pill label="Retry" size="md" onClick={onRetry} />}
  </div>
);

export const WhatsAppIcon: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.52 3.48A11.87 11.87 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.91c0 2.1.55 4.15 1.6 5.96L.07 24l6.29-1.65a11.9 11.9 0 0 0 5.7 1.45h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.46-8.41ZM12.07 21.78h-.01a9.88 9.88 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.88 9.88 0 0 1-1.51-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.12 1.03 6.99 2.9a9.84 9.84 0 0 1 2.89 7c0 5.45-4.44 9.87-9.89 9.87Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.89-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.87 1.21 3.07c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);
