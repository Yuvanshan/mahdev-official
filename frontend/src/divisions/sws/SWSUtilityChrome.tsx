import React, { useEffect } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import { useSwsGallery, useSwsServices } from './data';
import './sws.css';
import { pageHref, swsSiteHref } from './nav';

interface SWSUtilityChromeProps {
  onNavigate: (path: string) => void;
  position: 'header' | 'footer';
}

export const SWSUtilityChrome: React.FC<SWSUtilityChromeProps> = ({ onNavigate, position }) => {
  const services = useSwsServices();
  const galleryItems = useSwsGallery();

  useEffect(() => {
    document.body.classList.add('sws-own-chrome');
    return () => document.body.classList.remove('sws-own-chrome');
  }, []);

  if (position === 'header') {
    return (
      <div className="sws2 sws-site">
        <Header
          page={null}
          services={services}
          galleryItems={galleryItems}
          onOpenService={(service) => {
            onNavigate(service.pagePath
              ? swsSiteHref(service.pagePath)
              : `${pageHref('services')}?search=${encodeURIComponent(service.name)}`);
          }}
          onBookNow={() => onNavigate(pageHref('contact'))}
        />
      </div>
    );
  }

  return (
    <div className="sws2 sws-site">
      <Footer />
    </div>
  );
};
