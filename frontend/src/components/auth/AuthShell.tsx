import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CalendarCheck, MapPin, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { AuthBuddies } from './AuthBuddies';
import { DIVISION_SITE_BRANDING, getDivisionSiteForHost, type DivisionSiteId } from '../../config/divisionSites';

interface AuthShellProps {
  title: string;
  subtitle: string;
  /** Small icon shown above the title. */
  icon: React.ReactNode;
  children: React.ReactNode;
  /** Content under the card (e.g. "Already have an account?"). */
  footer?: React.ReactNode;
}

// The account highlights, shown as chips above the form.
const PERKS = [
  { icon: CalendarCheck, short: 'All bookings' },
  { icon: Truck, short: 'Order tracking' },
  { icon: Sparkles, short: 'Faster enquiries' },
];

const DIVISION_PERKS: Record<DivisionSiteId, typeof PERKS> = {
  sws: [
    { icon: CalendarCheck, short: 'Event bookings' },
    { icon: Sparkles, short: 'Enquiries' },
    { icon: ShieldCheck, short: 'Your details' },
  ],
  u1: [
    { icon: CalendarCheck, short: 'Studio bookings' },
    { icon: Sparkles, short: 'Sessions' },
    { icon: ShieldCheck, short: 'Your details' },
  ],
  it: [
    { icon: Sparkles, short: 'Enquiries' },
    { icon: CalendarCheck, short: 'Updates' },
    { icon: ShieldCheck, short: 'Your details' },
  ],
  travels: [
    { icon: MapPin, short: 'Travel plans' },
    { icon: CalendarCheck, short: 'Bookings' },
    { icon: ShieldCheck, short: 'Your details' },
  ],
  mart: [
    { icon: Truck, short: 'Orders' },
    { icon: Sparkles, short: 'Checkout' },
    { icon: ShieldCheck, short: 'Your details' },
  ],
};

/**
 * Centred layout for the sign-in, registration and password pages: highlight chips
 * above the form card. Motion is reduced for visitors who ask their device for less animation.
 */
export const AuthShell: React.FC<AuthShellProps> = ({ title, subtitle, icon, children, footer }) => {
  const reduceMotion = useReducedMotion();
  const divisionId = typeof window !== 'undefined'
    ? getDivisionSiteForHost(window.location.hostname)
      || (window.location.pathname.match(/^\/(sws|u1|it|travels|mart)(?:\/|$)/)?.[1] as keyof typeof DIVISION_SITE_BRANDING | undefined)
    : undefined;
  const divisionBrand = divisionId ? DIVISION_SITE_BRANDING[divisionId] : undefined;
  const perks = divisionId ? DIVISION_PERKS[divisionId] : PERKS;
  const brandLink = divisionBrand ? (
    <div className="mb-6 flex flex-nowrap items-center justify-center gap-2 sm:gap-5" role="group" aria-label={`${divisionBrand.name} account secured by Mahdev`}>
      <img src={divisionBrand.logoPath} alt={`${divisionBrand.name} logo`} className="h-10 w-20 shrink-0 rounded-lg object-contain sm:h-14 sm:w-28" />
      <span className="auth-shell__connector inline-flex shrink-0" role="img" aria-label="Secure account by Mahdev">
        <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
      </span>
      <span className="auth-shell__mahdev-logo-frame shrink-0">
        <img src="/logo.png" alt="Mahdev logo" className="h-10 w-20 object-contain sm:h-14 sm:w-28" />
      </span>
    </div>
  ) : null;
  const rise = (delay: number) => ({
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <div className={`auth-shell auth-shell--${divisionId || 'mahdev'} relative min-h-[88vh] overflow-hidden bg-[#FAF6EF]`}>
      {/* Soft animated colour fields behind the card. */}
      <motion.div
        aria-hidden="true"
        className="auth-shell__glow--primary pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full blur-3xl"
        animate={reduceMotion ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="auth-shell__glow--secondary pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl"
        animate={reduceMotion ? undefined : { x: [0, -30, 0], y: [0, -40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* The SWS header floats over the page, so SWS needs extra room at the top. */}
      <div className={`relative mx-auto flex min-h-[88vh] w-full max-w-lg flex-col justify-center px-4 py-8 sm:px-6 sm:py-14 ${divisionId === 'sws' ? 'sm:pt-28' : ''}`}>
        {/* Form card */}
        <div className="w-full">
          {/* The account highlights as compact chips above the card. */}
          <motion.ul {...rise(0)} aria-label="Account highlights" className="mb-4 flex gap-2 overflow-x-auto pb-1 no-visible-scrollbar sm:flex-wrap sm:justify-center">
            {perks.map(({ icon: Icon, short }) => (
              <li key={short} className="auth-shell__perk inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-xs font-semibold shadow-xs">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {short}
              </li>
            ))}
          </motion.ul>
          <AuthBuddies />
          <motion.div
            {...rise(0.05)}
            className="auth-shell__card relative rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10 sm:p-9"
          >
            <div className="mb-6 text-center">
              {brandLink}
              <motion.div
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
                className="auth-shell__icon-mark mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#861F31] to-[#B23A4E] text-white shadow-lg"
              >
                {icon}
              </motion.div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">{subtitle}</p>
            </div>
            {children}
          </motion.div>
          {footer && <motion.div {...rise(0.2)} className="mt-5 text-center text-sm text-slate-600">{footer}</motion.div>}
          <motion.p {...rise(0.25)} className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Secured by Google. Your details are only used for your bookings and orders.
          </motion.p>
        </div>
      </div>
    </div>
  );
};
