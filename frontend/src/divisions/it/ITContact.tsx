import React from 'react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { ITEnquiryForm } from './ITEnquiryForm';

/** "Just say hello": bold details on the left, green-outlined enquiry form on the right. */
export const ITContact: React.FC = () => (
  <section id="contact" className="itx-contact" aria-labelledby="itx-contact-title">
    <div className="itx-wrap itx-contact-grid">
      <div className="itx-contact-info">
        <h2 id="itx-contact-title" className="itx-h2">Just say hello</h2>
        <p className="itx-lede">Please feel free to reach out through the form. We look forward to hearing from you.</p>
        {[COMPANY_INFO.offices.colombo, COMPANY_INFO.offices.trincomalee].map((office) => (
          <div key={office.id} className="itx-contact-item">
            <p className="itx-contact-label">{office.name}:</p>
            <p className="itx-contact-value">{office.address}</p>
          </div>
        ))}
        <div className="itx-contact-item">
          <p className="itx-contact-label">Email:</p>
          <a className="itx-contact-value" href={getMailtoLink(COMPANY_INFO.email)}>{COMPANY_INFO.email}</a>
        </div>
        <div className="itx-contact-item">
          <p className="itx-contact-label">Call us:</p>
          <a className="itx-contact-value" href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a>
        </div>
      </div>
      <div className="itx-panel"><ITEnquiryForm idPrefix="itx-contact" /></div>
    </div>
  </section>
);
