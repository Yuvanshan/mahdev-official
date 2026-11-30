import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useITEnquiry, type EnquiryValues } from './useITEnquiry';

const FIELDS: Array<{ key: keyof EnquiryValues; label: string; type?: string; autoComplete?: string; max: number; required?: boolean }> = [
  { key: 'name', label: 'Full name', autoComplete: 'name', max: 120, required: true },
  { key: 'email', label: 'Email address', type: 'email', autoComplete: 'email', max: 254, required: true },
  { key: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', max: 20 },
  { key: 'subject', label: 'Project title', max: 160 },
];

/** Enquiry form shared by the quote modal and the contact block. */
export const ITEnquiryForm: React.FC<{ idPrefix: string; defaultSubject?: string }> = ({ idPrefix, defaultSubject }) => {
  const { values, errors, loading, reference, honeypot, setHoneypot, setField, submit, reset } = useITEnquiry(defaultSubject);

  if (reference) {
    return (
      <div className="itx-success" role="status">
        <CheckCircle2 aria-hidden="true" />
        <p className="itx-success-ref">Ref: {reference}</p>
        <p>Thank you, {values.name}. We will be in touch soon.</p>
        <button type="button" className="itx-btn-outline" onClick={reset}>Send another</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="itx-form">
      {errors.form && <div role="alert" className="itx-alert"><AlertCircle aria-hidden="true" />{errors.form}</div>}
      {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
      <div className="itx-hp" aria-hidden="true">
        <label htmlFor={`${idPrefix}-hp`}>Leave this field blank</label>
        <input id={`${idPrefix}-hp`} type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>
      {FIELDS.map((field) => (
        <div key={field.key} className="itx-field">
          <label htmlFor={`${idPrefix}-${field.key}`}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
          <input
            id={`${idPrefix}-${field.key}`} name={field.key} type={field.type || 'text'} autoComplete={field.autoComplete}
            maxLength={field.max} required={field.required} value={values[field.key]}
            aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `${idPrefix}-${field.key}-err` : undefined}
            onChange={(e) => setField(field.key, e.target.value)}
          />
          {errors[field.key] && <p id={`${idPrefix}-${field.key}-err`} className="itx-err">{errors[field.key]}</p>}
        </div>
      ))}
      <div className="itx-field">
        <label htmlFor={`${idPrefix}-message`}>Message <span aria-hidden="true">*</span></label>
        <textarea
          id={`${idPrefix}-message`} name="message" rows={4} required minLength={10} maxLength={5000} value={values.message}
          aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? `${idPrefix}-message-err` : undefined}
          onChange={(e) => setField('message', e.target.value)}
        />
        {errors.message && <p id={`${idPrefix}-message-err`} className="itx-err">{errors.message}</p>}
      </div>
      <button type="submit" className="itx-btn-green" disabled={loading}>
        {loading ? 'Sending…' : 'Submit inquiry'}
      </button>
    </form>
  );
};
