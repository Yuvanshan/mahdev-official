import React from 'react';
import type { SWSService } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { ImageWithShimmer } from '../../components/ui/ImageWithShimmer';

const BULLETS = 4;
const STACK_COUNT = 9;

interface ServiceStackProps {
  services: SWSService[];
  onOpen: (service: SWSService) => void;
}

/**
 * "What we do best": each row sticks 50px from the top while the next row slides over it, and the
 * covered row shrinks (a scroll-driven animation, see sws-home.css). Pure CSS, no scroll listener.
 */
export const ServiceStack: React.FC<ServiceStackProps> = ({ services, onOpen }) => (
  <section className="sws-services" aria-labelledby="sws-services-title">
    <div className="sws-container sws-section-title">
      <h2 id="sws-services-title" className="sws-h2 sws-h2--lg sws-gradient-text">What We Do Best</h2>
      <p>Thoughtfully planned. Beautifully executed.</p>
    </div>
    <ul className="sws-stack">
      {services.slice(0, STACK_COUNT).map((service) => (
        <li key={service.id} className="sws-stack__item">
          <figure className="sws-stack__fig">
            <ImageWithShimmer
              src={service.imageUrl}
              fallbackSources={service.gallery}
              alt={preferSavedAlt(service.imageAlt, getSwsImageAlt(service.name, service.tagline))}
              className="absolute inset-0"
              imageWidth={1080}
            />
            {/* Phone layout: the text card is hidden, so the title and button sit on the photo. */}
            <div className="sws-stack__glass">
              <span>{service.name}</span>
              <button type="button" className="sws-stack__btn" onClick={() => onOpen(service)}>Explore This Collection</button>
            </div>
          </figure>
          <div className="sws-stack__info">
            <div className="sws-stack__card">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <ul>
                {service.features.slice(0, BULLETS).map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <div className="sws-stack__actions">
                <button type="button" className="sws-stack__btn" onClick={() => onOpen(service)} aria-label={`Explore ${service.name}`}>Explore This Collection</button>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  </section>
);
