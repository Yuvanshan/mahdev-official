import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, LoaderCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { completeAuthBridgeSignIn, redeemAuthBridgeTicket, type RedeemedAuthBridge } from '../services/authBridgeService';
import { DIVISION_SITE_BRANDING, getDivisionSiteForHost } from '../config/divisionSites';

interface AuthBridgeViewProps {
  onNavigate: (path: string) => void;
}

function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  try {
    const parsed = new URL(value, window.location.origin);
    return parsed.origin === window.location.origin && parsed.pathname !== '/auth/bridge'
      ? `${parsed.pathname}${parsed.search}${parsed.hash}`
      : '/';
  } catch {
    return '/';
  }
}

export const AuthBridgeView: React.FC<AuthBridgeViewProps> = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const [message, setMessage] = useState('Connecting your Mahdev account securely…');
  const [error, setError] = useState('');
  const [handoff, setHandoff] = useState<RedeemedAuthBridge | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [returnPath] = useState(() => safeReturnPath(new URLSearchParams(window.location.search).get('returnTo')));
  const [ticket] = useState(() => new URLSearchParams(window.location.search).get('ticket') || '');

  useEffect(() => {
    // Remove the one-use ticket from the address bar and browser history immediately.
    window.history.replaceState(window.history.state, '', '/auth/bridge');
    if (!ticket) {
      setError('This sign-in handoff is missing or has expired. Please sign in again.');
      return;
    }
    let active = true;
    redeemAuthBridgeTicket(ticket)
      .then((result) => {
        if (active) {
          setHandoff(result);
          setMessage('Confirm the Mahdev account you want to use on this division.');
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Could not connect your Mahdev account.');
      });
    return () => { active = false; };
  }, [ticket]);

  useEffect(() => {
    if (isAuthenticated && handoff && user?.uid === handoff.uid) onNavigate(returnPath);
  }, [handoff, isAuthenticated, onNavigate, returnPath, user?.uid]);

  const handleContinue = async () => {
    if (!handoff || isSigningIn) return;
    setIsSigningIn(true);
    setError('');
    try {
      await completeAuthBridgeSignIn(handoff.customToken);
      setMessage('Your account is connected. Taking you to the site…');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not connect your Mahdev account.');
      setIsSigningIn(false);
    }
  };

  const hostDivision = getDivisionSiteForHost(window.location.hostname);
  const divisionName = hostDivision
    ? ({ sws: 'SWS Event Management', u1: 'U1 Studio', it: 'Mahdev IT Solutions', travels: 'Mahdev Travels', mart: 'Mahdev Online Mart' } as const)[hostDivision]
    : 'Mahdev';
  const divisionLogo = hostDivision ? DIVISION_SITE_BRANDING[hostDivision].logoPath : '/logo.png';

  return (
    <section className="grid min-h-[75svh] place-items-center bg-[#FAF8F4] px-5 py-16">
      <section className="w-full max-w-lg border border-stone-200 bg-white px-7 py-10 text-center shadow-sm sm:px-12 sm:py-14" aria-live="polite">
        <div className="mb-7 flex items-center justify-center gap-4 text-stone-700">
          <span className="grid h-14 w-14 place-items-center border border-stone-200 bg-white p-1.5"><img src={divisionLogo} alt={`${divisionName} logo`} className="max-h-full max-w-full object-contain" /></span>
          <ArrowLeftRight className="h-5 w-5 text-[#C9A24A]" aria-hidden="true" />
          <span className="grid h-14 w-14 place-items-center rounded-full border border-stone-200 bg-[#FAF8F4] p-1.5"><img src="/logo.png" alt="Mahdev logo" className="max-h-full max-w-full object-contain" /></span>
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">{divisionName} · by Mahdev Pvt Ltd</p>
        {error ? (
          <>
            <h1 className="mt-4 font-editorial text-3xl font-semibold text-stone-900">Sign-in handoff expired</h1>
            <p className="mt-3 text-sm leading-6 text-stone-600">{error}</p>
            <button type="button" onClick={() => onNavigate(`/login?redirect=${encodeURIComponent(returnPath)}`)} className="mt-7 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white">Continue to sign in</button>
          </>
        ) : handoff && !(isAuthenticated && user?.uid === handoff.uid) ? (
          <>
            <h1 className="mt-4 font-editorial text-3xl font-semibold text-stone-900">Continue with your account</h1>
            <p className="mt-3 text-sm leading-6 text-stone-600">You’re connecting to {divisionName} using:</p>
            <p className="mt-2 break-words font-semibold text-stone-900">{handoff.accountLabel}</p>
            <button type="button" disabled={isSigningIn} onClick={() => void handleContinue()} className="mt-7 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60">
              {isSigningIn ? 'Connecting…' : 'Continue to this division'}
            </button>
            <p className="mt-4 text-xs text-stone-500">You can cancel by closing this page. The sign-in link can only be used once.</p>
          </>
        ) : (
          <>
            <h1 className="mt-4 font-editorial text-3xl font-semibold text-stone-900">One Mahdev account</h1>
            <p className="mt-3 text-sm leading-6 text-stone-600">{message}</p>
            <div className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-stone-500">
              {isAuthenticated ? <ShieldCheck className="h-4 w-4 text-emerald-700" /> : <LoaderCircle className="h-4 w-4 animate-spin text-[#861F31]" />}
              Secure, one-time sign-in handoff
            </div>
          </>
        )}
      </section>
    </section>
  );
};

