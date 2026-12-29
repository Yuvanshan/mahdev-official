import React from 'react';

/** Skips re-rendering its children while `when` is true, so typing in an editor does not redraw the list behind it. */
export const Freeze = React.memo(
  ({ children }: { when: boolean; children: React.ReactNode }) => <>{children}</>,
  (_previous, next) => next.when,
);
