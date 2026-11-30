/** Clips long names the way the storefront cards do (cut, then "..."). */
export const truncate = (text: string, max: number): string => (text.length > max ? `${text.slice(0, max)}...` : text);

/** True when the visitor asked the OS to reduce motion. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
