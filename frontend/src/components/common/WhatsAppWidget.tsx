import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, MessageCircle, X } from 'lucide-react';
import { notifyWhatsAppClick } from '../../utils/whatsapp';
import { COMPANY_INFO, getWhatsAppUrl } from '../../config/company';
import { DIVISIONS } from '../../config/divisions';
import { DIVISION_SITE_BRANDING, type DivisionSiteId } from '../../config/divisionSites';
import { useAuth } from '../../context/AuthContext';

const WELCOME_SHOWN_KEY = 'mahdev:whatsapp-welcome-shown';

const WhatsAppMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
    <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.6a12 12 0 0 0 5.8 1.5h.1c6.6 0 12-5.4 12-12a11.8 11.8 0 0 0-3.7-8.4ZM12.1 22a10 10 0 0 1-5.1-1.4l-.4-.2-3.7 1 1-3.6-.3-.4A9.9 9.9 0 1 1 12.1 22Zm5.5-7.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.1 3c.1.2 2 3.1 4.9 4.3.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.1-1.4-.1-.1-.3-.2-.6-.4Z" />
  </svg>
);

/** Short two-note chime from the Web Audio API (no audio file). Browsers may block it before the first tap or click; that is fine. */
const playNotificationSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    [880, 1175].forEach((frequency, index) => {
      const start = context.currentTime + index * 0.14;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.15, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.24);
    });
    // Autoplay is usually blocked on landing: the context stays suspended, so the chime plays on the first tap, click or key press.
    const closeLater = () => window.setTimeout(() => void context.close(), 600);
    if (context.state === 'suspended') {
      const resume = () => {
        void context.resume();
        closeLater();
        ['pointerdown', 'keydown', 'touchstart'].forEach((name) => window.removeEventListener(name, resume));
      };
      ['pointerdown', 'keydown', 'touchstart'].forEach((name) => window.addEventListener(name, resume, { once: true }));
    } else {
      closeLater();
    }
  } catch (error) {
    console.warn('[WhatsAppWidget] Could not play notification sound:', error);
  }
};

export const WhatsAppWidget: React.FC<{ hideOnMobile?: boolean; divisionId?: DivisionSiteId }> = ({ hideOnMobile = false, divisionId }) => {
  const { user } = useAuth();
  // Division name and number come from the division config; the main site uses the company name.
  const brandName = divisionId ? DIVISION_SITE_BRANDING[divisionId].name : COMPANY_INFO.name;
  const brandPhone = divisionId ? DIVISIONS[divisionId].contactPhone : COMPANY_INFO.primaryPhone;
  const welcomeShownKey = `${WELCOME_SHOWN_KEY}:${divisionId || 'mahdev'}`;
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [hasUnreadNotice, setHasUnreadNotice] = useState(false);
  const [showWelcomeNotice, setShowWelcomeNotice] = useState(false);
  const [isBackToTopVisible, setIsBackToTopVisible] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );

  useEffect(() => {
    const mobileViewport = window.matchMedia('(max-width: 767px)');
    const updateViewport = () => setIsMobileViewport(mobileViewport.matches);
    updateViewport();
    mobileViewport.addEventListener('change', updateViewport);
    return () => mobileViewport.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    if (isOpen || (hideOnMobile && isMobileViewport)) return;
    try {
      if (sessionStorage.getItem(welcomeShownKey) === '1') return;
    } catch (error) {
      console.warn('[WhatsAppWidget] Could not read welcome state:', error);
    }

    const timer = window.setTimeout(() => {
      setHasUnreadNotice(true);
      setShowWelcomeNotice(true);
      playNotificationSound();
      try {
        sessionStorage.setItem(welcomeShownKey, '1');
      } catch (error) {
        console.warn('[WhatsAppWidget] Could not save welcome state:', error);
      }
    }, 500);
    const dismissTimer = window.setTimeout(() => setShowWelcomeNotice(false), 6000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(dismissTimer);
    };
  }, [isOpen, hideOnMobile, isMobileViewport, welcomeShownKey]);

  const dismissUnreadNotice = () => {
    setHasUnreadNotice(false);
    setShowWelcomeNotice(false);
    try {
      sessionStorage.setItem(welcomeShownKey, '1');
    } catch (error) {
      console.warn('[WhatsAppWidget] Could not save welcome state:', error);
    }
  };

  useEffect(() => {
    let frame = 0;
    const updateVisibility = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const isVisible = window.scrollY > 400;
        setIsBackToTopVisible((current) => current === isVisible ? current : isVisible);
      });
    };
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateVisibility);
    };
  }, []);

  const openChat = () => {
    const name = user?.fullName?.trim().split(/\s+/)[0];
    setMessage(name
      ? `Hi ${brandName}, I'm ${name}. I would like to know more about your services.`
      : `Hi ${brandName}, I would like to know more about your services.`);
    dismissUnreadNotice();
    setIsOpen(true);
  };

  const sendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanMessage = message.trim();
    if (!cleanMessage) return;
    const url = getWhatsAppUrl(brandPhone, cleanMessage);
    notifyWhatsAppClick();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const mobilePosition = !divisionId || divisionId === 'sws' ? 'bottom-24' : 'bottom-6';

  return (
    <div className={`whatsapp-widget${divisionId ? ' whatsapp-widget--division' : ''}${hideOnMobile ? ' whatsapp-widget--mobile-hidden' : ''} fixed ${mobilePosition} right-4 z-[120] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6`}>
      {isBackToTopVisible && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="back-to-top-button relative z-[125] mb-1 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-lg transition duration-200 hover:scale-105 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={`${brandName} WhatsApp support`}
          className="whatsapp-panel w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-[1.4rem]"
        >
          <div className="whatsapp-panel-header">
            <div className="whatsapp-panel-avatar">
              <WhatsAppMark className="h-6 w-6 fill-current" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold tracking-wide">{brandName} Support</p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/75">
                <span className="whatsapp-online-dot" /> Here to help you
              </p>
            </div>
            <span className="whatsapp-secure-tag"><Check className="h-3 w-3" /> WhatsApp</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp chat invitation"
              className="whatsapp-close-button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="whatsapp-panel-body">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Start a conversation</p>
            <div className="whatsapp-message-bubble">
              <p className="text-sm leading-6 text-slate-800">
                {user?.fullName?.trim()
                  ? `Hi ${user.fullName.trim().split(/\s+/)[0]}! You're chatting with ${brandName} support.`
                  : `Welcome to ${brandName} support. How can we help you today?`}
              </p>
              <span className="whatsapp-message-time">Now</span>
            </div>
            <p className="text-xs leading-5 text-slate-500">Send us a message and we’ll continue with you on WhatsApp.</p>
            <form onSubmit={sendMessage} className="whatsapp-message-form">
              <label className="sr-only" htmlFor="mahdev-whatsapp-message">Your WhatsApp message</label>
              <input
                id="mahdev-whatsapp-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={2000}
                placeholder="Write your message..."
                className="whatsapp-message-input"
              />
              <button
                type="submit"
                disabled={!message.trim()}
                aria-label="Continue to WhatsApp"
                className="whatsapp-send-button"
              >
                <WhatsAppMark className="h-4 w-4 shrink-0 fill-current" />
                <span>Continue</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
            </form>
            <p className="whatsapp-panel-footnote">Opens WhatsApp in a new tab</p>
          </div>
        </section>
      )}

      {showWelcomeNotice && !isOpen && (
        <div className="whatsapp-popup-notification">
          <button type="button" onClick={openChat} className="whatsapp-popup-body" aria-label="Open WhatsApp chat">
            <span className="whatsapp-popup-title">{brandName} WhatsApp Support</span>
            <span className="whatsapp-popup-text">Need help with {brandName}? Chat with us on WhatsApp.</span>
          </button>
          <button type="button" onClick={dismissUnreadNotice} aria-label="Close notification" className="whatsapp-popup-close">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={isOpen ? () => setIsOpen(false) : openChat}
        aria-label={isOpen ? 'Close WhatsApp support' : `Chat with ${brandName} on WhatsApp`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="whatsapp-launcher flex h-14 w-14 items-center justify-center rounded-full text-white transition duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-4"
      >
        {isOpen ? <X className="h-6 w-6" /> : (
          <>
            <MessageCircle className="h-7 w-7" strokeWidth={2.25} />
            {hasUnreadNotice && (
              <span
                className="whatsapp-notification-badge"
                role="status"
                aria-label={`New ${brandName} WhatsApp support message`}
              >
                1
              </span>
            )}
          </>
        )}
      </button>
    </div>
  );
};
