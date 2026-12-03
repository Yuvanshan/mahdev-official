import React from 'react';
import { BriefcaseBusiness, Camera, Home, Phone, Sparkles } from 'lucide-react';
import { pageHref, type SwsPage } from './nav';
import { useSwsPage } from './hooks';

const ITEMS: ReadonlyArray<{ page: SwsPage; label: string; icon: typeof Home }> = [
  { page: 'home', label: 'Home', icon: Home },
  { page: 'services', label: 'Services', icon: Sparkles },
  { page: 'projects', label: 'Projects', icon: BriefcaseBusiness },
  { page: 'gallery', label: 'Gallery', icon: Camera },
  { page: 'contact', label: 'Contact', icon: Phone },
];

export const SWSBottomNavigation: React.FC = () => {
  const currentPage = useSwsPage();

  return (
    <nav className="sws-bottom-nav" aria-label="SWS quick navigation">
      {ITEMS.map(({ page, label, icon: Icon }) => (
        <a
          key={page}
          className="sws-bottom-nav__link"
          href={pageHref(page)}
          aria-current={currentPage === page ? 'page' : undefined}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
};
