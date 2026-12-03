import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { analyticsService } from '../../services/analyticsService';
import { firestoreContactsService } from '../../services/firestore/contacts';
import { notificationService } from '../../services/notificationService';
import { checkActionThrottle, evaluateBotRisk } from '../../utils/securityProtection';

type FormValues = { name: string; email: string; phone: string; subject: string; message: string };
type FormErrors = Partial<Record<keyof FormValues | 'bot', string>>;

const EMPTY_FORM: FormValues = { name: '', email: '', phone: '', subject: 'Event enquiry', message: '' };

/** SWS contact form using the same saved contact submission and notification flow as Mahdev. */
export const SWSContactForm: React.FC<{ className?: string; title?: string }> = ({
  className = '',
  title = 'Send an event enquiry',
}) => {
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [honeypot, setHoneypot] = useState('');
  const [renderedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState('');
  const [submitError, setSubmitError] = useState('');

  const update = (field: keyof FormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, bot: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: FormErrors = {};
    const botCheck = evaluateBotRisk({ honeypotValue: honeypot, formRenderTime: renderedAt, email: form.email, messageOrNotes: form.message });
    if (!botCheck.isLegitimate) nextErrors.bot = botCheck.reason || 'Please review your details and try again.';
    if (!checkActionThrottle('sws_contact_submit', 2000)) nextErrors.bot = 'Please wait a moment before sending another enquiry.';
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (form.phone.trim() && !/^[+0-9\s()-]{7,20}$/.test(form.phone.trim())) nextErrors.phone = 'Enter a valid phone number.';
    if (form.subject.trim().length < 3) nextErrors.subject = 'Tell us what your enquiry is about.';
    if (form.message.trim().length < 10) nextErrors.message = 'Please add at least 10 characters of detail.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const subject = `SWS Event Enquiry: ${form.subject.trim()}`;
      const message = `Enquiry topic: ${form.subject.trim()}\n\n${form.message.trim()}`;
      const id = await firestoreContactsService.submitContact({
        fullName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        division: 'sws',
        subject,
        message,
      });
      setReference(id);
      try {
        analyticsService.trackQuoteRequested('sws', form.subject.trim());
        void notificationService.notifyQuoteRequestReceived({
          name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), service: form.subject.trim(), division: 'SWS Event Management',
        }).catch((error: unknown) => console.warn('[SWS contact] Customer notification failed:', error));
        void notificationService.notifyAdminQuoteRequest({
          name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), division: 'SWS Event Management', details: message,
        }).catch((error: unknown) => console.warn('[SWS contact] Admin notification failed:', error));
      } catch (error) {
        console.warn('[SWS contact] Could not dispatch a follow-up notification:', error);
      }
    } catch (error) {
      console.error('[SWS contact] Could not save the enquiry:', error);
      setSubmitError('We could not send your enquiry. Your details are still here; please try again or contact SWS directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setReference('');
    setSubmitError('');
  };

  return (
    <section className={`sws-contact-form rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`} aria-label="SWS event enquiry form">
      {reference ? (
        <div className="py-3 text-center" role="status" aria-live="polite">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold text-slate-900">Enquiry sent to SWS</h3>
          <p className="mt-1 text-sm text-slate-600">Thank you. The SWS team will follow up with you.</p>
          <p className="mt-3 text-xs text-slate-500">Reference: <strong className="font-mono text-slate-800">{reference}</strong></p>
          <Button type="button" variant="outline" size="sm" onClick={reset} className="mt-4">Send another enquiry</Button>
        </div>
      ) : (
        <>
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm text-slate-600">Share your event details and the SWS team will get back to you.</p>
          <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
            {submitError && <div role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>{submitError}</span></div>}
            {errors.bot && <div role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>{errors.bot}</span></div>}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="sws-contact-website">Leave this field blank</label>
              <input id="sws-contact-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="sws-contact-name" label="Your name *" autoComplete="name" maxLength={120} required value={form.name} onChange={(event) => update('name', event.target.value)} error={errors.name} placeholder="Full name" />
              <Input id="sws-contact-email" label="Email address *" type="email" autoComplete="email" maxLength={254} required value={form.email} onChange={(event) => update('email', event.target.value)} error={errors.email} placeholder="you@example.com" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="sws-contact-phone" label="Phone / WhatsApp" type="tel" autoComplete="tel" maxLength={20} value={form.phone} onChange={(event) => update('phone', event.target.value)} error={errors.phone} placeholder="075 092 8078" />
              <Input id="sws-contact-subject" label="Event or enquiry *" maxLength={160} required value={form.subject} onChange={(event) => update('subject', event.target.value)} error={errors.subject} placeholder="Wedding, birthday, rentals..." />
            </div>
            <Textarea id="sws-contact-message" label="How can we help? *" rows={4} minLength={10} maxLength={3000} required value={form.message} onChange={(event) => update('message', event.target.value)} error={errors.message} placeholder="Event date, venue, guest count, services or other details..." />
            <Button type="submit" variant="primary" fullWidth disabled={submitting} className="!text-white" rightIcon={<Send className="h-4 w-4" />}>
              {submitting ? 'Sending enquiry…' : 'Send enquiry'}
            </Button>
          </form>
        </>
      )}
    </section>
  );
};
