import React, { useState } from 'react';
import { firestoreInquiriesService } from '../../services/firestore/inquiries';
import { Pill } from './ui';

type FormState = { status: 'idle' } | { status: 'sending' } | { status: 'sent'; ref: string } | { status: 'error' };

/** Contact enquiry form. Saves through the same inquiries service the booking modal uses. */
export const EnquiryForm: React.FC<{ serviceNames: string[] }> = ({ serviceNames }) => {
  const [state, setState] = useState<FormState>({ status: 'idle' });

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? '').trim();
    const name = field('name');
    const email = field('email');
    const phone = field('phone');
    const message = field('message');
    const service = field('service');
    if (!name || !email || !phone || !message) return; // the browser's required attributes normally stop this first

    const ref = `U1-ENQ-${Math.floor(100000 + Math.random() * 900000)}`;
    setState({ status: 'sending' });
    try {
      await firestoreInquiriesService.createInquiry({
        id: ref,
        name,
        fullName: name,
        email,
        phone,
        service: service || undefined,
        serviceName: service || undefined,
        divisionId: 'u1',
        division: 'U1 Studio (Photography & Cinema)',
        subject: `U1 Studio enquiry${service ? `: ${service}` : ''}`,
        message,
        status: 'New',
        source: 'u1_contact_form',
      });
      form.reset();
      setState({ status: 'sent', ref });
    } catch (error) {
      console.warn('[U1 enquiry] Could not send the enquiry:', error);
      setState({ status: 'error' });
    }
  };

  return (
    <form className="u1-form" onSubmit={onSubmit} aria-busy={state.status === 'sending'}>
      <div className="u1-form__row">
        <div className="u1-field">
          <label htmlFor="u1-name">Full name</label>
          <input id="u1-name" name="name" type="text" autoComplete="name" required maxLength={120} />
        </div>
        <div className="u1-field">
          <label htmlFor="u1-phone">Phone</label>
          <input id="u1-phone" name="phone" type="tel" autoComplete="tel" required maxLength={32} />
        </div>
      </div>
      <div className="u1-field">
        <label htmlFor="u1-email">Email</label>
        <input id="u1-email" name="email" type="email" autoComplete="email" required maxLength={160} />
      </div>
      {serviceNames.length > 0 && (
        <div className="u1-field">
          <label htmlFor="u1-service">Service</label>
          <select id="u1-service" name="service" defaultValue="">
            <option value="">Select a service</option>
            {serviceNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>
      )}
      <div className="u1-field">
        <label htmlFor="u1-message">Message</label>
        <textarea id="u1-message" name="message" required maxLength={2000} />
      </div>
      <div className="u1-form__submit">
        <Pill type="submit" size="lg" label={state.status === 'sending' ? 'Sending' : 'Send Enquiry'} disabled={state.status === 'sending'} />
      </div>
      <div aria-live="polite">
        {state.status === 'sent' && <p className="u1-form__status u1-form__status--ok" role="status">Thank you. Reference {state.ref}.</p>}
        {state.status === 'error' && <p className="u1-form__status" role="alert">Could not send. Please try again or use WhatsApp.</p>}
      </div>
    </form>
  );
};
