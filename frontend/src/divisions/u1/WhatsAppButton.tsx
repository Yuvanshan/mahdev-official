import React from 'react';
import { getDivisionWhatsAppUrl, notifyWhatsAppClick } from '../../utils/whatsapp';
import { WhatsAppIcon } from './ui';

/** Floating WhatsApp button, bottom-right, using the site's existing number and U1 greeting. */
export const WhatsAppButton: React.FC = () => (
  <a
    className="u1-wa"
    href={getDivisionWhatsAppUrl('u1')}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with U1 Studio on WhatsApp (opens in a new tab)"
    onClick={notifyWhatsAppClick}
  >
    <WhatsAppIcon />
  </a>
);
