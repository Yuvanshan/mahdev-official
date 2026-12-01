import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  MessageCircle,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Building2,
  Layers,
  Shield,
  ArrowUpRight,
} from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { OptimizedImage } from '../components/ui/OptimizedImage';
import { DisplayHeading, H2, H3, BodyLarge, Body } from '../components/ui/Heading';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { SEOHead } from '../components/layout/SEOHead';
import { DivisionAccountLink } from '../components/common/DivisionAccountLink';
import { DIVISIONS, DIVISION_LIST } from '../config/divisions';
import { DivisionId } from '../types';
import { useFirestoreDataContext } from '../context/FirestoreDataContext';
import { getTelLink } from '../config/company';
import { firestoreInquiriesService } from '../services/firestore/inquiries';

interface DivisionComingSoonViewProps {
  divisionId: string;
  onNavigate: (route: string) => void;
}

export const DivisionComingSoonView: React.FC<DivisionComingSoonViewProps> = ({
  divisionId,
  onNavigate,
}) => {
  const { divisions, companySettings } = useFirestoreDataContext();

  // Normalize division key
  const normalizedKey: DivisionId =
    divisionId === 'u1-studio' || divisionId === 'u1-cinema'
      ? 'u1'
      : divisionId === 'it-solutions' || divisionId === 'mahdev-it'
      ? 'it'
      : divisionId === 'online-mart' || divisionId === 'mahdev-mart'
      ? 'mart'
      : divisionId === 'sws-event-management' || divisionId === 'sws-events'
      ? 'sws'
      : divisionId === 'mahdev-travels'
      ? 'travels'
      : (divisionId as DivisionId);

  const fallbackConfig = DIVISIONS[normalizedKey] || DIVISIONS.sws;

  const firestoreDiv = divisions.find(
    (d) =>
      d.id === divisionId ||
      d.id === normalizedKey ||
      d.slug === divisionId ||
      d.slug === normalizedKey
  );

  const divisionName = firestoreDiv?.name || fallbackConfig.name;
  const shortName = firestoreDiv?.shortName || fallbackConfig.shortName || divisionName;
  const hasMismatchedTravelCopy = (value: unknown): value is string =>
    normalizedKey === 'travels' &&
    typeof value === 'string' &&
    /\bSWS\b|wedding mandap|stage decor|event furniture|concert arena|flagship division/i.test(value);
  const configuredTagline = firestoreDiv?.tagline || fallbackConfig.tagline;
  const tagline = hasMismatchedTravelCopy(configuredTagline) ? fallbackConfig.tagline : configuredTagline;
  const accentColor = firestoreDiv?.accentColor || fallbackConfig.accentColor || '#861F31';
  const heroImage =
    (firestoreDiv as any)?.defaultImageUrl ||
    (firestoreDiv as any)?.fallbackImageUrl ||
    firestoreDiv?.heroImageUrl ||
    firestoreDiv?.imageUrl ||
    (firestoreDiv?.hero as any)?.defaultImageUrl ||
    (firestoreDiv?.hero as any)?.fallbackImageUrl ||
    (firestoreDiv?.hero as any)?.imageUrl ||
    fallbackConfig.imageUrl ||
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80';

  const logoImage =
    firestoreDiv?.logoUrl ||
    (firestoreDiv as any)?.logo ||
    (fallbackConfig as any)?.logoUrl ||
    (fallbackConfig as any)?.logo;

  const configuredComingSoonTitle = (firestoreDiv as any)?.comingSoonTitle;
  const comingSoonTitle =
    typeof configuredComingSoonTitle === 'string' &&
    configuredComingSoonTitle.trim() &&
    !hasMismatchedTravelCopy(configuredComingSoonTitle)
      ? configuredComingSoonTitle
      : `${shortName} is Coming Soon`;

  const defaultComingSoonMessage = normalizedKey === 'travels'
    ? 'Mahdev Travels is preparing bespoke Sri Lankan journeys, private transport, and curated stays. We are finalizing our launch details and look forward to helping you plan your next trip.'
    : `We are curating state-of-the-art infrastructure, exclusive enterprise services, and calibrated equipment for ${divisionName}. Our engineering and creative teams are finalizing every standard of perfection before our grand public launch.`;
  const configuredComingSoonMessage = (firestoreDiv as any)?.comingSoonMessage;
  const comingSoonMessage =
    typeof configuredComingSoonMessage === 'string' &&
    configuredComingSoonMessage.trim() &&
    !hasMismatchedTravelCopy(configuredComingSoonMessage)
      ? configuredComingSoonMessage
      : defaultComingSoonMessage;

  const configuredExpectedLaunch = (firestoreDiv as any)?.comingSoonExpectedLaunch;
  const hasStaleTravelTimeline =
    normalizedKey === 'travels' &&
    typeof configuredExpectedLaunch === 'string' &&
    /\b(?:later this year|this year)\b/i.test(configuredExpectedLaunch);
  const expectedLaunch =
    typeof configuredExpectedLaunch === 'string' &&
    configuredExpectedLaunch.trim() &&
    !hasStaleTravelTimeline
      ? configuredExpectedLaunch
      : 'Launch date to be announced';

  const contactPhone = companySettings?.primaryPhone || '075 092 8078';
  const contactEmail = companySettings?.email || 'info.mahdev.lk@gmail.com';

  // VIP Access Form state
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscriberName, setSubscriberName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionError, setSubscriptionError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !subscriberEmail.trim() || !subscriberEmail.includes('@')) return;

    setIsSubmitting(true);
    setSubscriptionError('');
    try {
      await firestoreInquiriesService.createInquiry({
        name: subscriberName.trim() || 'VIP Subscriber',
        email: subscriberEmail.trim(),
        phone: contactPhone,
        division: normalizedKey,
        service: `${divisionName} VIP Launch Alert`,
        message: `Registered for early VIP access & launch announcement for ${divisionName}.`,
        status: 'new',
      });
      setIsSubscribed(true);
    } catch (err) {
      console.error('[ComingSoon] Could not save the launch notification request:', err);
      setSubscriptionError('We could not save your request. Please try again or contact us on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello ${divisionName}, I am inquiring about the upcoming launch and services. Please share preliminary packages and availability.`
  );
  const whatsappUrl = `https://wa.me/94750928078?text=${whatsappMessage}`;

  // Other active divisions
  const otherDivisions = DIVISION_LIST.filter((d) => d.id !== normalizedKey);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-rose-500 selection:text-white relative z-10">
      <SEOHead
        title={`${divisionName} | Coming Soon | Mahdev Pvt Ltd`}
        description={comingSoonMessage}
      />

      {/* Top Header Navigation Strip */}
      <div className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md relative z-20">
        <SectionContainer className="py-3.5 flex items-center justify-end">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Clock className="w-3 h-3 animate-spin" />
              <span>Launch In Preparation</span>
            </span>

            <DivisionAccountLink className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-white text-xs font-semibold transition-colors hover:bg-slate-800 [&>svg]:h-4 [&>svg]:w-4" />

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Inquiry</span>
            </a>
          </div>
        </SectionContainer>
      </div>

      {/* Hero Visual Section */}
      <div className="relative flex-1 flex flex-col justify-center overflow-hidden py-16 sm:py-24 z-10">
        {/* Background Image with Deep Overlay */}
        <div className="absolute inset-0 z-0">
          <OptimizedImage
            src={heroImage}
            alt={divisionName}
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="w-full h-full object-cover object-center filter brightness-[0.25] scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-950/60" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${accentColor} 0%, transparent 70%)`,
            }}
          />
        </div>

        <SectionContainer className="relative z-20 max-w-4xl mx-auto text-center px-4">
          {/* Optional Brand Logo */}
          {logoImage && (
            <div className="mx-auto mb-5 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 p-3 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-2xl">
              <OptimizedImage
                src={logoImage}
                alt={divisionName}
                optimizedWidth={320}
                loading="eager"
                sizes="80px"
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 shadow-xl mb-6 backdrop-blur-sm">
            <span
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: accentColor }}
            />
            <span className="text-[11px] font-bold tracking-widest uppercase text-slate-300">
              New Operating Division • Launching Soon
            </span>
          </div>

          {/* Division Title & Tagline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-4 leading-tight">
            {comingSoonTitle}
          </h1>

          <p className="text-base sm:text-xl text-slate-300 font-light mb-6 max-w-2xl mx-auto">
            {tagline}
          </p>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto mb-10">
            {comingSoonMessage}
          </p>

          {/* Expected Timeline Pill */}
          {expectedLaunch && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-mono mb-12 shadow-lg">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Timeline:</span>
              <strong className="text-white font-semibold">{expectedLaunch}</strong>
            </div>
          )}

          {/* Early Access Notification Form */}
          <div className="max-w-md mx-auto bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-2xl backdrop-blur-xl mb-12 text-left">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold text-white tracking-wide">
                Register for VIP Launch Privilege
              </h2>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Receive priority booking slots, launch pricing schedules, and private previews.
            </p>

            {isSubscribed ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-bold">You are on the VIP priority list!</p>
                  <p className="text-emerald-500/80">We will notify you immediately upon public launch.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                {subscriptionError && (
                  <p role="alert" aria-live="assertive" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{subscriptionError}</span>
                  </p>
                )}
                <div>
                  <input
                    type="text"
                    name="subscriberName"
                    autoComplete="name"
                    maxLength={120}
                    value={subscriberName}
                    onChange={(e) => {
                      setSubscriberName(e.target.value);
                      setSubscriptionError('');
                    }}
                    placeholder="Your Name / Organization"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    name="subscriberEmail"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={subscriberEmail}
                    onChange={(e) => {
                      setSubscriberEmail(e.target.value);
                      setSubscriptionError('');
                    }}
                    placeholder="Enter official email address"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md"
                  >
                    {isSubmitting ? 'Registering...' : 'Notify Me'}
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Quick Direct Inquiries Action Bar */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Inquire on WhatsApp ({contactPhone})</span>
            </a>

            <a
              href={getTelLink(contactPhone)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
            >
              <Phone className="w-4 h-4 text-slate-400" />
              <span>Call Hotline: {contactPhone}</span>
            </a>

            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-transparent hover:bg-slate-900 text-slate-400 hover:text-white text-xs font-semibold transition-colors"
            >
              <span>Explore Group Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </SectionContainer>
      </div>

      {/* Explore Other Business Divisions Strip */}
      <div className="border-t border-slate-800/80 bg-slate-950 py-10">
        <SectionContainer>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Operating Subsidiaries
              </p>
              <h2 className="text-base font-bold text-white">Explore Other Active Divisions</h2>
            </div>
            <button
              onClick={() => onNavigate('/#divisions')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
            >
              <span>View All 5 Divisions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherDivisions.map((div) => (
              <button
                key={div.id}
                onClick={() => onNavigate(div.route)}
                className="group p-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-left transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold text-white uppercase"
                    style={{ backgroundColor: div.accentColor }}
                  >
                    {div.shortName}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </div>
                <h4 className="text-xs font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
                  {div.name}
                </h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {div.tagline}
                </p>
              </button>
            ))}
          </div>
        </SectionContainer>
      </div>
    </div>
  );
};
