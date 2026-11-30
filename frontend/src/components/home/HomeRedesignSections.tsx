import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarDays,
  Users,
} from 'lucide-react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { MAHDEV_WHATSAPP_NUMBER } from '../../utils/whatsapp';
import { OptimizedImage } from '../ui/OptimizedImage';
import { DIVISION_LIST } from '../../config/divisions';

const OCCASIONS = [
  { name: 'Weddings', terms: ['wedding', 'marriage'] },
  { name: 'Outdoor events', filterTerm: 'outdoor', terms: ['outdoor', 'garden', 'marquee', 'tent', 'open air', 'reception'] },
  { name: 'Engagements', terms: ['engagement', 'homecoming'] },
  { name: 'Baby showers', terms: ['baby', 'shower'] },
  { name: 'Big girl ceremonies', terms: ['big girl', 'half saree'] },
  { name: 'Cradle ceremonies', terms: ['cradle', 'newborn'] },
  { name: 'Birthdays', terms: ['birthday', 'birthdays'] },
  { name: 'Corporate events', terms: ['corporate', 'conference'] },
];

const PROCESS = ['Explore services', 'Contact us', 'Confirm your booking', 'Enjoy the experience'];

const WHATSAPP_URL =
  `https://wa.me/${MAHDEV_WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi Mahdev, I would like to plan an event.')}`;
const HOME_GALLERY_PLACEHOLDERS = [0, 1, 2, 3];

interface HomeDiscoverySectionsProps {
  onNavigate: (route: string) => void;
}

export const HomeDiscoverySections: React.FC<HomeDiscoverySectionsProps> = ({ onNavigate }) => (
  <HomeDiscoverySectionsContent onNavigate={onNavigate} />
);

const HomeDiscoverySectionsContent: React.FC<HomeDiscoverySectionsProps> = ({ onNavigate }) => {
  const { gallery, isGalleryLoading, divisions } = useFirestoreDataContext();
  const divisionCount = divisions.length || DIVISION_LIST.length;
  const metrics = [
    { label: 'Projects done', value: '1,800+', detail: 'Across all Mahdev divisions', icon: Briefcase },
    { label: 'Customer satisfaction', value: '99.8%', detail: 'Committed to every experience', icon: Users },
    { label: 'Years of experience', value: '5+', detail: 'Serving customers across Sri Lanka', icon: CalendarDays },
    { label: 'Specialist divisions', value: String(divisionCount), detail: 'SWS, U1 Studio, IT, Travel, Mart & more', icon: Building2 },
  ];
  const galleryCards = useMemo(() => {
    const images = gallery
      .filter((item) => item.status !== 'hidden')
      .map((item) => {
        const candidates = [
          ...(Array.isArray(item.images) ? item.images : []),
          (item as any).imageUrl,
          (item as any).thumbnailUrl,
          item.mediaUrl,
          item.url,
        ].filter((url): url is string => typeof url === 'string' && url.trim().length > 0);
        const image = candidates.find((url) => !/\.(mp4|webm|mov|m4v|ogv)(?:[?#]|$)/i.test(url));
        if (!image) return null;
        const title = item.title || '';
        const tags = Array.isArray(item.tags) ? item.tags.join(' ') : '';
        const categories = `${item.category || ''} ${item.tag || ''} ${tags}`;
        return {
          image,
          title,
          categories,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
    const classifyText = (value: string) =>
      OCCASIONS
        .flatMap((occasion) => occasion.terms
          .filter((term) => value.toLowerCase().includes(term))
          .map((term) => ({ occasion, term })))
        .sort((a, b) => b.term.length - a.term.length)[0]?.occasion;
    const classifiedImages = images.map((item) => ({
      ...item,
      occasion: classifyText(item.title) || classifyText(item.categories),
    }));
    const usedImages = new Set<string>();

    return OCCASIONS.map((occasion) => {
      const match = classifiedImages.find((item) => item.occasion?.name === occasion.name && !usedImages.has(item.image));
      if (!match) return null;
      usedImages.add(match.image);
      return { name: occasion.name, image: match.image, filterTerm: 'filterTerm' in occasion ? occasion.filterTerm : occasion.terms[0] };
    }).filter((item): item is { name: string; image: string; filterTerm: string } => item !== null);
  }, [gallery]);
  return (
  <>
    <section className="home-trust-wrap" aria-label="Mahdev in numbers">
      <h2 className="home-trust-heading">Mahdev's Specialist Divisions &amp; Services in Trincomalee</h2>
      <div className="home-trust-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article className="home-trust-card" key={metric.label}>
              <span className="home-trust-icon"><Icon aria-hidden="true" /></span>
              <p>
                <strong className="home-trust-value">{metric.value}</strong>
                <span className="home-trust-label">{metric.label}</span>
                <span className="home-trust-detail">{metric.detail}</span>
              </p>
            </article>
          );
        })}
      </div>
    </section>

    {(galleryCards.length > 0 || isGalleryLoading) && (
      <section className="home-section home-occasions">
        <div className="home-section-heading">
          <p className="home-eyebrow">From the Mahdev gallery</p>
          <h2>What are you <em>celebrating?</em></h2>
        </div>
        <div className="home-occasion-grid">
          {galleryCards.length
            ? galleryCards.map((occasion, index) => (
                <button
                  type="button"
                  className={`home-occasion${index === 0 ? ' home-occasion--feature' : ''}${index === 7 ? ' home-occasion--wide' : ''}`}
                  key={`${occasion.name}-${occasion.image}`}
                  aria-label={`Explore ${occasion.name} from the Mahdev gallery`}
                  onClick={() => {
                    onNavigate(`/sws?category=${encodeURIComponent(occasion.filterTerm)}`);
                  }}
                >
                  <OptimizedImage
                    src={occasion.image}
                    alt=""
                    aria-hidden="true"
                    optimizedWidth={640}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    loading="lazy"
                    className="home-occasion-image"
                  />
                  <span className="home-occasion-label">
                    <span>{occasion.name}</span>
                    <span className="home-occasion-more"><span className="home-occasion-more-label">Explore this collection</span><ArrowRight aria-hidden="true" /></span>
                  </span>
                </button>
              ))
            : HOME_GALLERY_PLACEHOLDERS.map((item, index) => (
                <div
                  key={item}
                  aria-hidden="true"
                  className={`home-occasion animate-pulse bg-slate-200${index === 0 ? ' home-occasion--feature' : ''}`}
                />
              ))}
        </div>
      </section>
    )}

    <div className="home-marquee" aria-label="Mahdev divisions">
      <div className="home-marquee-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <span className="home-marquee-run" key={copy}>
            SWS Event Management <i>✦</i> <em>U1 Studio</em> <i>✦</i> IT Solutions <i>✦</i>
            <em>Mahdev Travels</em> <i>✦</i> Online Mart <i>✦</i> More specialist divisions <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  </>
  );
};

interface HomeConversionSectionsProps {
  onNavigate: (route: string) => void;
}

export const HomeConversionSections: React.FC<HomeConversionSectionsProps> = ({ onNavigate }) => {
  return (
    <>
      <section className="home-process-section">
        <div className="home-section-heading">
          <p className="home-eyebrow">Simple from the start</p>
          <h2>From first hello to <em>beautifully done.</em></h2>
        </div>
        <ol className="home-process-grid">
          {PROCESS.map((step, index) => (
            <li key={step}>
              <span className="home-process-number">0{index + 1}</span>
              <strong>{step}</strong>
              <ArrowUpRight aria-hidden="true" />
            </li>
          ))}
        </ol>
      </section>

      <section className="home-cta-band">
        <div>
          <p className="home-eyebrow">Your next chapter starts here</p>
          <h2>Focus on your day. <em>We’ll design it.</em></h2>
        </div>
        <button type="button" className="home-button home-button--light" onClick={() => onNavigate('/contact')}>
          Request a quote <ArrowRight aria-hidden="true" />
        </button>
      </section>
    </>
  );
};
