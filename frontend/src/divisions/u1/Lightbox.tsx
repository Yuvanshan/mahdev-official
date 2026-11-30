import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { U1PortfolioItem } from '../../data/u1Data';
import { getU1ImageAlt } from '../../data/u1LocalSeo';
import { inquireMediaAssetOnWhatsApp, shareMediaAsset } from '../../utils/mediaShare';

/** Full-screen viewer on a blurred 90% black backdrop. Arrow keys move, Escape closes, a click outside the photo closes, focus stays inside. */
export const Lightbox: React.FC<{
  items: U1PortfolioItem[];
  index: number;
  onIndex: (next: number) => void;
  onClose: () => void;
}> = ({ items, index, onIndex, onClose }) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const item = items[index];
  const last = items.length - 1;
  const go = (step: number) => onIndex(index + step > last ? 0 : index + step < 0 ? last : index + step);

  // Move focus in on open and back to the opener on close; lock page scroll.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight') go(1);
      else if (event.key === 'ArrowLeft') go(-1);
      else if (event.key === 'Tab') {
        // Keep Tab inside the dialog.
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href]');
        if (!focusable?.length) return;
        const first = focusable[0];
        const end = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          end.focus();
        } else if (!event.shiftKey && document.activeElement === end) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!item) return null;
  const payload = { id: item.id, title: item.title, url: item.imageUrl, category: item.category, division: 'u1', description: item.description };

  const share = async () => {
    const result = await shareMediaAsset(payload);
    setToast(result.message);
    window.setTimeout(() => setToast(null), 2500);
  };

  return (
    <div
      ref={dialogRef}
      className="u1-lb"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title}, image ${index + 1} of ${items.length}`}
      onClick={onClose}
    >
      <button ref={closeRef} type="button" className="u1-lb__close" aria-label="Close photo view" onClick={onClose}>
        <X aria-hidden="true" />
      </button>
      {items.length > 1 && (
        <>
          <button type="button" className="u1-lb__nav u1-lb__nav--prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="u1-lb__nav u1-lb__nav--next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }}>
            <ChevronRight aria-hidden="true" />
          </button>
        </>
      )}
      <div className="u1-lb__stage" onClick={(e) => e.stopPropagation()}>
        <img key={item.id} src={item.imageUrl} alt={getU1ImageAlt(item.title, item.category)} />
      </div>
      <div className="u1-lb__cap" onClick={(e) => e.stopPropagation()}>
        <span className="u1-lb__title">{item.title}</span>
        <span className="u1-lb__meta" aria-live="polite">{[item.category, `${index + 1} / ${items.length}`].join(' · ')}</span>
        <div className="u1-lb__actions">
          {toast && <span className="u1-lb__toast" role="status">{toast}</span>}
          <button type="button" className="u1-lb__btn u1-lb__btn--egg" onClick={() => inquireMediaAssetOnWhatsApp(payload)}>Enquire on WhatsApp</button>
          <button type="button" className="u1-lb__btn" onClick={share}>Share</button>
        </div>
      </div>
    </div>
  );
};
