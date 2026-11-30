import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { U1Service } from '../../data/u1Data';
import { getU1ImageAlt } from '../../data/u1LocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import type { DataState } from './data';
import { pageHref } from './hooks';
import { CardsSkeleton, Reveal, SectionTitle, StateMessage } from './ui';

export const imagesOf = (service: U1Service) => (service.gallery?.length ? service.gallery : [service.imageUrl]).filter(Boolean);
export const altOf = (service: U1Service) => preferSavedAlt(service.imageAlt, getU1ImageAlt(service.name, service.tagline));

/** Shared loading, error and empty handling for the service views. */
export const WithState: React.FC<{ state: DataState<U1Service>; children: (items: U1Service[]) => React.ReactNode }> = ({ state, children }) => {
  if (state.status === 'loading') return <CardsSkeleton />;
  if (state.status === 'error') return <StateMessage tone="error" message={state.message} onRetry={state.retry} />;
  if (state.status === 'empty') return <StateMessage message="No services match right now." />;
  return <>{children(state.items)}</>;
};

/** Home services: six cards that flip to a second photo on hover or focus, price bar in egg yellow mono. */
export const ServiceCards: React.FC<{ state: DataState<U1Service>; onDetails: (service: U1Service) => void }> = ({ state, onDetails }) => (
  <section className="u1-section" aria-labelledby="u1-services-h">
    <div className="u1-services">
      <SectionTitle id="u1-services-h" centered>Our Services</SectionTitle>
      <div style={{ height: 40 }} />
      <WithState state={state}>
        {(items) => (
          <>
            <ul className="u1-cards">
              {items.slice(0, 6).map((service, index) => {
                const [main, preview] = imagesOf(service);
                return (
                  <Reveal as="li" key={service.id} delay={(index % 6) * 60} className="u1-card">
                    <div className="u1-card__media">
                      <div className="u1-flip">
                        <div className="u1-flip__face">{main && <img src={main} alt={altOf(service)} loading="lazy" decoding="async" />}</div>
                        <div className="u1-flip__face u1-flip__face--back" aria-hidden="true">
                          {(preview || main) && <img src={preview || main} alt="" loading="lazy" decoding="async" />}
                        </div>
                      </div>
                    </div>
                    <div className="u1-card__price">{service.startingPrice || 'Get Quote'}</div>
                    <div className="u1-card__body">
                      <h3 className="u1-card__title">{service.name}</h3>
                      <button type="button" className="u1-card__link" onClick={() => onDetails(service)} aria-label={`Details: ${service.name}`}>
                        Details <ArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
            <div className="u1-center-row">
              <a className="u1-pill u1-pill--outline" href={pageHref('services')}>
                <span>View All Services</span>
                <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </>
        )}
      </WithState>
    </div>
  </section>
);
