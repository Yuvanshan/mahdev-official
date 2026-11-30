import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { MartRoute } from '../route';
import { useMartNav } from '../MartNavContext';

export interface ToastData {
  message: string;
  action?: { label: string; route: MartRoute };
}

/** Bottom-centre green snackbar (same look as the reference's notifications) with an optional link, e.g. to the cart. */
export const Toast: React.FC<{ toast: ToastData | null; onDismiss: () => void }> = ({ toast, onDismiss }) => {
  const { go, hrefFor } = useMartNav();
  return (
    <div role="status" aria-live="polite">
      {toast && (
        <div className="mx-toast">
          <CheckCircle2 size={20} aria-hidden="true" />
          <span>{toast.message}</span>
          {toast.action && (
            <a href={hrefFor(toast.action.route)} onClick={(e) => { e.preventDefault(); onDismiss(); go(toast.action!.route); }}>{toast.action.label}</a>
          )}
        </div>
      )}
    </div>
  );
};
