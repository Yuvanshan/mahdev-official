import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  X,
  Calendar,
  Sparkles,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Users,
  Clock,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Banknote,
  Layers,
} from 'lucide-react';
import {
  SWS_PACKAGES,
  SWSService,
  SWSPackage,
  SWSRentalItem,
} from '../../data/swsData';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { buildWhatsAppMessage, MAHDEV_WHATSAPP_NUMBER, notifyWhatsAppClick } from '../../utils/whatsapp';
import { firestoreInquiriesService } from '../../services/firestore/inquiries';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { normaliseInternationalPhone } from '../../../../shared/domain/sriLankaIdentity';

interface SWSBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: SWSService | null;
  initialPackage?: SWSPackage | null;
  initialRentalItem?: SWSRentalItem | null;
  services: SWSService[];
  rentals: SWSRentalItem[];
  isQuoteMode?: boolean;
}

export const SWSBookingModal: React.FC<SWSBookingModalProps> = ({
  isOpen,
  onClose,
  initialService,
  initialPackage,
  initialRentalItem,
  services,
  rentals,
  isQuoteMode = false,
}) => {
  const [eventType, setEventType] = useState('Wedding');
  const [selectedServiceId, setSelectedServiceId] = useState(initialService?.id || '');
  const [selectedPackageId, setSelectedPackageId] = useState(initialPackage?.id || '');
  const [selectedRentalId, setSelectedRentalId] = useState(initialRentalItem?.id || '');
  const [eventDate, setEventDate] = useState('');
  const [alternateDate, setAlternateDate] = useState('');
  const [venueLocation, setVenueLocation] = useState('');
  const [guestCount, setGuestCount] = useState('Not sure yet');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [budgetTier, setBudgetTier] = useState('Not sure yet');

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [inquiryRef, setInquiryRef] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [submissionError, setSubmissionError] = useState('');
  const submissionInFlight = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (initialService) {
      setSelectedServiceId(initialService.id);
      setSelectedPackageId('');
      setSelectedRentalId('');
      const serviceLabel = `${initialService.name} ${initialService.category}`.toLowerCase();
      if (serviceLabel.includes('cradle')) setEventType('Cradle Ceremony');
      else if (/puberty|big girl/.test(serviceLabel)) setEventType('Puberty Ceremony');
      else if (serviceLabel.includes('birthday')) setEventType('Birthday');
      else if (serviceLabel.includes('corporate')) setEventType('Corporate');
      else if (serviceLabel.includes('engagement')) setEventType('Engagement');
      else if (serviceLabel.includes('baby shower')) setEventType('Baby Shower');
      else if (serviceLabel.includes('wedding')) setEventType('Wedding');
    } else if (initialPackage) {
      setSelectedPackageId(initialPackage.id);
      setSelectedServiceId('');
      setSelectedRentalId('');
      if (initialPackage.name.includes('Corporate')) setEventType('Corporate');
      else setEventType('Wedding');
    } else if (initialRentalItem) {
      setSelectedRentalId(initialRentalItem.id);
      setSelectedServiceId('');
      setSelectedPackageId('');
      setSpecialRequirements(
        `Rental Item: ${initialRentalItem.name} (${initialRentalItem.categoryLabel})\nRate: ${initialRentalItem.dailyRate}\nEstimated Quantity: ${initialRentalItem.minOrderQuantity || 1} units`
      );
    }
  }, [initialService, initialPackage, initialRentalItem]);

  const reduceMotion = useReducedMotion();
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>('button[aria-label="Close booking modal"]')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submissionInFlight.current) {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  const selectedSrv = selectedServiceId
    ? services.find((service) => service.id === selectedServiceId) ||
      (initialService?.id === selectedServiceId ? initialService : null)
    : null;
  const selectedPkg = selectedPackageId
    ? SWS_PACKAGES.find((pkg) => pkg.id === selectedPackageId) ||
      (initialPackage?.id === selectedPackageId ? initialPackage : null)
    : null;
  const selectedRent = selectedRentalId
    ? rentals.find((rental) => rental.id === selectedRentalId) ||
      (initialRentalItem?.id === selectedRentalId ? initialRentalItem : null)
    : null;

  const getFullWhatsAppUrl = (refId?: string) => {
    const title = selectedPkg?.name || selectedSrv?.name || selectedRent?.name || `${eventType} Event Enquiry`;
    const sku = (selectedPkg as any)?.sku || (selectedSrv as any)?.sku || (selectedRent as any)?.sku || `SRV-SWS-${eventType.slice(0, 3).toUpperCase()}`;
    const img = selectedSrv?.imageUrl || (selectedPkg as any)?.imageUrl || selectedRent?.imageUrl || '';

    const text = buildWhatsAppMessage({
      title,
      sku,
      category: eventType,
      divisionName: 'SWS Event Management',
      packageName: selectedPkg?.name,
      bookingId: refId || inquiryRef || 'SWS-DIRECT-WEB',
      date: eventDate || 'Date to be confirmed',
      location: venueLocation,
      customerName: clientName,
      customerPhone: clientPhone,
      customerEmail: clientEmail,
      customerNotes: specialRequirements,
      imageUrl: img || undefined,
      type: 'booking',
    });
    return `https://wa.me/${MAHDEV_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submissionInFlight.current) return;
    if (!normaliseInternationalPhone(clientPhone)) {
      setPhoneError('Enter a valid phone number.');
      return;
    }

    submissionInFlight.current = true;
    setIsSubmitting(true);
    setPhoneError('');
    setSubmissionError('');
    const ref = inquiryRef || `SWS-EVT-${Math.floor(100000 + Math.random() * 900000)}`;
    setInquiryRef(ref);

    const srvTitle = selectedPkg?.name || selectedSrv?.name || selectedRent?.name || `${eventType} Event Production`;

    try {
      notifyWhatsAppClick();
      window.open(getFullWhatsAppUrl(ref), '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.warn('[SWSBookingModal] WhatsApp redirect error:', err);
    }

    try {
      await firestoreInquiriesService.createInquiry({
        id: ref,
        name: clientName,
        fullName: clientName,
        email: clientEmail,
        phone: clientPhone,
        service: srvTitle,
        serviceName: srvTitle,
        divisionId: 'sws',
        division: 'SWS Event Management',
        subject: `SWS Event Booking / Quote: ${srvTitle}`,
        message: `Event Type: ${eventType}\nTarget Date: ${eventDate || 'TBD'}\nGuest Count: ${guestCount}\nVenue/Location: ${venueLocation}\nBudget Range: ${budgetTier}\nSpecial Requirements: ${specialRequirements || 'None specified'}`,
        preferredDate: eventDate,
        location: venueLocation,
        status: 'New',
        source: 'sws_booking_modal',
      });
      setIsSubmitted(true);
    } catch (err) {
      console.warn('[SWSBookingModal] Inquiry submission failed:', err);
      setSubmissionError("We couldn't save your enquiry. Please contact SWS Event Management on WhatsApp or by phone at 075 092 8078.");
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setIsSubmitted(false);
    setInquiryRef('');
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setPhoneError('');
    setSubmissionError('');
    setSpecialRequirements('');
    onClose();
  };

  const whatsappMessage = encodeURIComponent(
    `Hello SWS Event Management, I am requesting a ${isQuoteMode ? 'Quote' : 'Booking Consultation'} for ${eventType} on ${eventDate || 'TBD'} in ${venueLocation} for ~${guestCount}. Ref: ${inquiryRef || 'Direct Web Inquiry'}. Name: ${clientName}`
  );

  return (
    // Above the fixed SWS header (z-997) so the close button is never hidden under it; fades and scales in and out.
    <AnimatePresence>
      {isOpen && (
    <motion.div
      key="sws-booking"
      className="sws-booking-backdrop fixed inset-0 z-[1100] overflow-y-auto overscroll-contain backdrop-blur-xl flex items-center justify-center p-3 pt-[max(.75rem,env(safe-area-inset-top))] pb-[max(.75rem,env(safe-area-inset-bottom))] sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
    >
      <motion.div
        ref={dialogRef}
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 max-h-[92dvh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sws-booking-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.32, 0.72, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--sws-blush)] text-[var(--sws-maroon)] flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="sws-booking-title" className="font-display text-base sm:text-lg font-bold text-slate-900">
                  {isQuoteMode ? 'Request Custom Event Quote' : 'Reserve Event Consultation'}
                </h3>
                <Badge variant="electric" size="sm">
                  SWS Events
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Official SWS Event Management booking and event coordination
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-11 h-11 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-60"
            aria-label="Close booking modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto flex-1 p-6">
          {isSubmitted ? (
            /* Success State */
            <div className="text-center py-6 sm:py-8 space-y-5">
              <div className={`w-16 h-16 rounded-full bg-[var(--sws-blush)] text-[var(--sws-gold-text)] flex items-center justify-center mx-auto border-2 border-[var(--sws-gold)]${reduceMotion ? '' : ' animate-bounce'}`}>
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <h4 id="sws-booking-title" className="font-display text-2xl font-bold text-slate-900">
                  Enquiry Received Successfully
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Thank you, <span className="font-semibold text-slate-900">{clientName}</span>. The SWS team has received your event enquiry.
                </p>
              </div>

              {/* Inquiry Summary Ticket */}
              <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Reference ID:</span>
                  <span className="font-mono font-bold text-[var(--sws-maroon)]">{inquiryRef}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Event Type:</span>
                  <span className="font-semibold text-slate-800">{eventType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Venue / Location:</span>
                  <span className="font-semibold text-slate-800">{venueLocation}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Target Date:</span>
                  <span className="font-semibold text-slate-800">{eventDate || 'Flexible / TBD'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Direct Contact:</span>
                  <span className="font-semibold text-slate-800">{clientPhone}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                  <span className="text-slate-500">Dispatched To:</span>
                  <span className="font-semibold text-[var(--sws-maroon)]">info.mahdev.lk@gmail.com</span>
                </div>
              </div>

              {/* WhatsApp Quick Link */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={getFullWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--sws-maroon)] hover:bg-[var(--sws-maroon-soft)] text-white text-xs font-bold shadow-md transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat on WhatsApp Now</span>
                </a>

                <Button variant="outline" size="md" onClick={resetForm} className="w-full sm:w-auto text-xs">
                  Done & Return
                </Button>
              </div>

              <div className="text-[11px] text-slate-400">
                SWS Event Management will follow up to discuss your enquiry and availability.
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="space-y-5" aria-busy={isSubmitting}>
              {submissionError && (
                <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
                  <p>{submissionError}</p>
                  <a
                    href={getFullWhatsAppUrl(inquiryRef || undefined)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-2"
                  >
                    Continue on WhatsApp
                  </a>
                </div>
              )}
              {/* Event Type & Selected Service/Package */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="sws-event-type" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Event Type
                  </label>
                  <select
                    id="sws-event-type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)] focus:border-[var(--sws-maroon)]"
                  >
                    <option value="Wedding">Wedding & Poruwa / Church Ceremony</option>
                    <option value="Engagement">Engagement & Ring Exchange</option>
                    <option value="Corporate">Corporate Event</option>
                    <option value="Birthday">Milestone Birthday / Social Party</option>
                    <option value="Cradle Ceremony">Cradle Ceremony</option>
                    <option value="Puberty Ceremony">Puberty Ceremony</option>
                    <option value="Baby Shower">Baby Shower</option>
                    <option value="Other">Other Event</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sws-interested-service" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Interested Service / Package
                  </label>
                  <select
                    id="sws-interested-service"
                    value={
                      selectedPackageId
                        ? `pkg:${selectedPackageId}`
                        : selectedServiceId
                        ? `svc:${selectedServiceId}`
                        : selectedRentalId
                        ? `rnt:${selectedRentalId}`
                        : 'custom'
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.startsWith('pkg:')) {
                        setSelectedPackageId(val.replace('pkg:', ''));
                        setSelectedServiceId('');
                        setSelectedRentalId('');
                      } else if (val.startsWith('svc:')) {
                        setSelectedServiceId(val.replace('svc:', ''));
                        setSelectedPackageId('');
                        setSelectedRentalId('');
                      } else if (val.startsWith('rnt:')) {
                        const rId = val.replace('rnt:', '');
                        setSelectedRentalId(rId);
                        setSelectedServiceId('');
                        setSelectedPackageId('');
                        const found = rentals.find((r) => r.id === rId);
                        if (found) {
                          setSpecialRequirements(
                            `Rental Item: ${found.name} (${found.categoryLabel})\nRate: ${found.dailyRate}\nEstimated Quantity: ${found.minOrderQuantity || 1} units`
                          );
                        }
                      } else {
                        setSelectedServiceId('');
                        setSelectedPackageId('');
                        setSelectedRentalId('');
                      }
                    }}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)] focus:border-[var(--sws-maroon)]"
                  >
                    <optgroup label="Individual Core Services">
                      {services.map((s) => (
                        <option key={s.id} value={`svc:${s.id}`}>
                          {s.name}{s.startingPrice ? ` (from ${s.startingPrice})` : ''}
                        </option>
                      ))}
                    </optgroup>
                    {initialPackage && (
                      <optgroup label="Selected Package">
                        <option value={`pkg:${initialPackage.id}`}>{initialPackage.name}</option>
                      </optgroup>
                    )}
                    {rentals.length > 0 && <optgroup label="Rental Equipment & Furniture">
                      {rentals.map((r) => (
                        <option key={r.id} value={`rnt:${r.id}`}>
                          {r.name} ({r.dailyRate})
                        </option>
                      ))}
                    </optgroup>}
                    <option value="custom">Custom Multi-Service / Multi-Equipment Scope</option>
                  </select>
                </div>
              </div>

              {/* Event Dates & Guest Attendance */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="sws-event-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Target Event Date
                  </label>
                  <input
                    id="sws-event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="sws-booking-field h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sws-alternate-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Alternate Date (Optional)
                  </label>
                  <input
                    id="sws-alternate-date"
                    type="date"
                    value={alternateDate}
                    onChange={(e) => setAlternateDate(e.target.value)}
                    className="sws-booking-field h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sws-guest-count" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Estimated Guests
                  </label>
                  <select
                    id="sws-guest-count"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)]"
                  >
                    <option value="Not sure yet">Not sure yet</option>
                    <option value="Under 50 Guests">Under 50 Guests (Intimate)</option>
                    <option value="50 - 150 Guests">50 - 150 Guests</option>
                    <option value="150 - 300 Guests">150 - 300 Guests</option>
                    <option value="300 - 600 Guests">300 - 600 Guests (Grand)</option>
                    <option value="600+ Guests">600+ Guests (Large Scale)</option>
                  </select>
                </div>
              </div>

              {/* Location & Budget Tier */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="sws-venue-location" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Venue / Location Hub
                  </label>
                  <select
                    id="sws-venue-location"
                    value={venueLocation}
                    onChange={(e) => setVenueLocation(e.target.value)}
                    required
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)]"
                  >
                    <option value="" disabled>Select an event city</option>
                    <option value="Trincomalee / Eastern Province">Trincomalee / Eastern Province</option>
                    <option value="Colombo / Western Province">Colombo / Western Province</option>
                    <option value="Nearby area">Nearby area</option>
                    <option value="Other location in Sri Lanka">Other location in Sri Lanka</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sws-budget-tier" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Estimated Production Budget
                  </label>
                  <select
                    id="sws-budget-tier"
                    value={budgetTier}
                    onChange={(e) => setBudgetTier(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[var(--sws-maroon)]"
                  >
                    <option value="Not sure yet">Not sure yet</option>
                    <option value="I have a budget in mind">I have a budget in mind</option>
                    <option value="Please advise">Please advise</option>
                  </select>
                </div>
              </div>

              {/* Client Contact Info */}
              <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Your Full Name"
                  className="h-11"
                  required
                  placeholder="Your name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
                <Input
                  label="Email Address"
                  type="email"
                  className="h-11"
                  required
                  placeholder="you@example.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                />
                <div>
                  <Input
                    label="Phone / WhatsApp"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    pattern="[0-9+(). -]{7,20}"
                    maxLength={20}
                    required
                    placeholder="075 092 8078"
                    value={clientPhone}
                    className={`h-11 ${phoneError ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={phoneError ? 'sws-phone-error' : undefined}
                    onChange={(e) => {
                      setClientPhone(e.target.value);
                      setPhoneError('');
                    }}
                  />
                  {phoneError && <p id="sws-phone-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">{phoneError}</p>}
                </div>
              </div>

              {/* Requirements */}
              <Textarea
                label="Vision, Color Palette, Venue Details & Special Requests"
                placeholder="Describe your color theme, specific floral desires, audio-visual needs, or timeline notes..."
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
              />

              {/* Notice */}
              <div className="p-3.5 rounded-xl bg-[var(--sws-blush)] border border-[var(--sws-gold)]/40 flex items-center gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[var(--sws-maroon)] shrink-0" />
                <span>
                  No immediate online payment required. SWS will issue a tailored scope specification & date lock confirmation.
                </span>
              </div>

              {/* Submit CTA */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <Button variant="outline" size="md" onClick={onClose} type="button" disabled={isSubmitting} className="text-xs">
                  Cancel
                </Button>
                <Button
                  variant="electric"
                  size="md"
                  type="submit"
                  disabled={isSubmitting}
                  leftIcon={<Calendar className="w-3.5 h-3.5" />}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  className="text-xs font-bold shadow-md shadow-black/10"
                >
                  {isSubmitting ? 'Submitting...' : isQuoteMode ? 'Submit Quote Request' : 'Confirm & Reserve Consultation'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
