import { useState } from 'react';
import { evaluateBotRisk, checkActionThrottle } from '../../utils/securityProtection';
import { firestoreContactsService } from '../../services/firestore/contacts';
import { notificationService } from '../../services/notificationService';
import { analyticsService } from '../../services/analyticsService';

export interface EnquiryValues { name: string; email: string; phone: string; subject: string; message: string }
const EMPTY: EnquiryValues = { name: '', email: '', phone: '', subject: '', message: '' };

/** Same submit pipeline as ContactCorporateSection (bot check, throttle, save, notify), fixed to the IT division. */
export function useITEnquiry(defaultSubject = '') {
  const [values, setValues] = useState<EnquiryValues>({ ...EMPTY, subject: defaultSubject });
  const [honeypot, setHoneypot] = useState('');
  const [renderedAt] = useState(() => Date.now());
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryValues | 'form', string>>>({});
  const [loading, setLoading] = useState(false);
  const [reference, setReference] = useState('');

  const setField = (key: keyof EnquiryValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next: typeof errors = {};
    const bot = evaluateBotRisk({ honeypotValue: honeypot, formRenderTime: renderedAt, email: values.email, messageOrNotes: values.message });
    if (!bot.isLegitimate) next.form = bot.reason || 'Verification check failed. Please try again.';
    else if (!checkActionThrottle('corporate_contact_submit', 2000)) next.form = 'Please wait a moment before resubmitting your inquiry.';
    if (values.name.trim().length < 2) next.name = 'Full name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Please enter a valid email address';
    if (values.phone.trim() && !/^[+0-9\s-()]{7,20}$/.test(values.phone.trim())) next.phone = 'Please enter a valid phone number';
    if (values.message.trim().length < 10) next.message = 'Message must be at least 10 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || !validate()) return;
    setLoading(true);
    let ref: string;
    try {
      ref = await firestoreContactsService.submitContact({
        fullName: values.name, email: values.email, phone: values.phone, division: 'it',
        subject: values.subject || 'General Contact Inquiry', message: values.message,
      });
    } catch (error) {
      console.error('[IT enquiry] Could not save the inquiry:', error);
      setErrors({ form: 'We could not submit your inquiry. Your details are still here; please try again or contact us directly.' });
      setLoading(false);
      return;
    }
    setLoading(false);
    setReference(ref);
    // The enquiry is saved; a failed notification must not undo that, so it is only logged.
    const report = (error: unknown) => console.error('[IT enquiry] Saved, but a notification failed:', error);
    try {
      analyticsService.trackQuoteRequested('it', values.subject || 'General Enterprise Consultation');
      void notificationService.notifyQuoteRequestReceived({ name: values.name, email: values.email, phone: values.phone, service: values.subject || 'General Enterprise Consultation', division: 'it' }).catch(report);
      void notificationService.notifyAdminQuoteRequest({ name: values.name, email: values.email, phone: values.phone, division: 'it', details: values.message }).catch(report);
    } catch (error) {
      report(error);
    }
  };

  const reset = () => { setValues({ ...EMPTY, subject: defaultSubject }); setReference(''); setErrors({}); };
  return { values, errors, loading, reference, honeypot, setHoneypot, setField, submit, reset };
}
