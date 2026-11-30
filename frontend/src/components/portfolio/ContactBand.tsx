import React from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { COMPANY_INFO, getTelLink } from '../../config/company';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { Reveal } from './MainReveal';

interface ContactBandProps {
  onNavigate: (route: string) => void;
}

// Closing call to action: dark card with two soft circles, scaling in from 95%.
export const ContactBand: React.FC<ContactBandProps> = ({ onNavigate }) => {
  const { companySettings } = useFirestoreDataContext();
  const phone = companySettings?.primaryPhone || COMPANY_INFO.primaryPhone;
  return (
    <section id="contact-band" className="mw-section mw-cta" aria-labelledby="contact-band-heading">
      <div className="mw-c">
        <Reveal from="scale" threshold={0.2}>
          <div className="mw-cta__card">
            <span className="mw-cta__blob mw-cta__blob--a" aria-hidden="true" />
            <span className="mw-cta__blob mw-cta__blob--b" aria-hidden="true" />
            <div className="mw-cta__row">
              <div className="mw-cta__copy">
                <h2 id="contact-band-heading" className="mw-h2">{COMPANY_INFO.tagline.split('|').map((part) => part.trim()).join(', ')}</h2>
                <p>Talk to the Mahdev team about your next project.</p>
              </div>
              <div className="mw-cta__buttons">
                <button type="button" className="mw-btn mw-btn--accent mw-btn--lg" onClick={() => onNavigate('/contact')}>
                  Contact us <ArrowRight aria-hidden="true" />
                </button>
                <a href={getTelLink(phone)} className="mw-btn mw-btn--ghost-light mw-btn--lg">
                  <Phone aria-hidden="true" /> {phone}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
