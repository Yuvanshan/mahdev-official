import React, { useRef } from 'react';
import { useDialog } from './hooks';
import { ITEnquiryForm } from './ITEnquiryForm';

/** Request-a-quote dialog wrapping the shared enquiry form. */
export const ITQuoteModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(open, onClose, panelRef);
  if (!open) return null;
  return (
    <div className="itx-overlay itx-overlay--quote itx-fade" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} className="itx-dialog itx-dialog--glass itx-pop" role="dialog" aria-modal="true" aria-labelledby="itx-quote-title" tabIndex={-1}>
        <button type="button" className="itx-close" onClick={onClose} aria-label="Close">&times;</button>
        <h2 id="itx-quote-title">Request a Quote</h2>
        <ITEnquiryForm idPrefix="itx-quote" />
      </div>
    </div>
  );
};
