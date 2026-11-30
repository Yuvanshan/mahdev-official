import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { U1Service } from '../../data/u1Data';
import type { DataState } from './data';
import { Pill, Reveal } from './ui';
import { WithState, altOf, imagesOf } from './ServiceCards';

const anchorId = (service: U1Service) => `u1-pack-${service.id}`;

/** Compact tile row under the page title; clicking a tile scrolls to its block (no bare #hash, App.tsx owns those). */
export const ServiceTiles: React.FC<{ state: DataState<U1Service> }> = ({ state }) => (
  <WithState state={state}>
    {(items) => (
      <>
        <ul className="u1-tiles" style={{ '--u1-cols': Math.min(items.length, 6) } as React.CSSProperties}>
          {items.slice(0, 6).map((service) => (
            <li key={service.id} style={{ display: 'contents' }}>
              <button
                type="button"
                className="u1-tile2"
                onClick={() => document.getElementById(anchorId(service))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                {imagesOf(service)[0] && <img src={imagesOf(service)[0]} alt="" loading="lazy" decoding="async" />}
                <span className="u1-tile2__cap">
                  <span>{service.startingPrice || 'Get Quote'}</span>
                  <b>{service.name}</b>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="u1-tiles-more"
          onClick={() => document.getElementById('u1-packs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        >
          Explore all services <ChevronDown aria-hidden="true" size={14} style={{ verticalAlign: 'middle' }} />
        </button>
      </>
    )}
  </WithState>
);

/** One service: large 3:4 photo with a thumbnail strip (0.45s crossfade) beside its text. Sides alternate on desktop. */
const Pack: React.FC<{ service: U1Service; flip: boolean; onBook: (s: U1Service) => void; onDetails: (s: U1Service) => void }> = ({ service, flip, onBook, onDetails }) => {
  const images = imagesOf(service);
  const [selected, setSelected] = useState(0);
  return (
    <article id={anchorId(service)} className={`u1-pack ${flip ? 'u1-pack--flip' : ''}`}>
      <div className="u1-pack__grid">
        <Reveal className="u1-pack__media">
          <div className="u1-pack__main">
            {images.map((src, i) => (
              <img key={src} className={i === selected ? 'is-on' : ''} src={src} alt={i === selected ? altOf(service) : ''} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
            ))}
            <div className="u1-pack__price">
              <b>{service.startingPrice || 'Get Quote'}</b>
              {service.priceNote && <span>{service.priceNote}</span>}
            </div>
          </div>
          {images.length > 1 && (
            <div className="u1-thumbs" role="tablist" aria-label={`${service.name} photos`}>
              {images.map((src, i) => (
                <button key={src} type="button" role="tab" className="u1-thumb" aria-selected={i === selected} aria-label={`Show photo ${i + 1}`} onClick={() => setSelected(i)}>
                  <img src={src} alt="" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
        </Reveal>
        <Reveal className="u1-pack__text" delay={100}>
          <h2 className="u1-pack__h">{service.name}</h2>
          <p className="u1-pack__p">{service.detailedDescription || service.description}</p>
          {service.deliverables.length > 0 && (
            <ul className="u1-pack__list">
              {service.deliverables.slice(0, 5).map((line) => <li key={line}>{line}</li>)}
            </ul>
          )}
          <div className="u1-pack__actions">
            <Pill label={service.startingPrice ? 'Book This Package' : 'Get Quote'} onClick={() => onBook(service)} />
            <button type="button" className="u1-textlink" onClick={() => onDetails(service)}>Details</button>
          </div>
        </Reveal>
      </div>
    </article>
  );
};

export const ServicePacks: React.FC<{ state: DataState<U1Service>; onBook: (s: U1Service) => void; onDetails: (s: U1Service) => void }> = ({ state, onBook, onDetails }) => (
  <div id="u1-packs">
    <WithState state={state}>
      {(items) => items.map((service, i) => <Pack key={service.id} service={service} flip={i % 2 === 1} onBook={onBook} onDetails={onDetails} />)}
    </WithState>
  </div>
);
