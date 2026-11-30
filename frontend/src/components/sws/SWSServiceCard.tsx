import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SWSService } from '../../data/swsData';
import { BlurredImageFrame } from '../common/BlurredImageFrame';
import { inAppLinkClick } from '../services/ServiceTile';
import { useAutoSlideImage } from '../../hooks/useAutoSlideImage';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';

interface SWSServiceCardProps {
  service: SWSService;
  onViewDetails: (service: SWSService) => void;
  onBookNow: (service: SWSService) => void;
  onRequestQuote: (service: SWSService) => void;
  index?: number;
}

export const SWSServiceCard: React.FC<SWSServiceCardProps> = ({
  service,
  onViewDetails,
  onBookNow,
  onRequestQuote,
  index = 0,
}) => {
  const images = (service.gallery?.length ? service.gallery : [service.imageUrl])
    .filter(Boolean)
    .slice(0, 5);
  const { activeIndex, containerRef } = useAutoSlideImage(images.length);
  const openDetails = () => onViewDetails(service);
  void onBookNow;
  void onRequestQuote;
  return (
    <article className={`sws-service-feature group grid overflow-hidden rounded-2xl border border-[#E7DCCB] bg-white shadow-sm md:min-h-[24rem] md:grid-cols-2 ${index % 2 ? 'sws-service-feature--reverse' : ''}`}>
      <a
        href={service.pagePath || '#services'}
        onClick={inAppLinkClick(openDetails)}
        aria-label={`Explore ${service.name}`}
        className="sws-service-feature__image relative block min-h-64 overflow-hidden bg-[#F4EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C6A15B] md:min-h-[24rem]"
      >
        <div ref={containerRef} className="absolute inset-0">
          <BlurredImageFrame
            src={images[activeIndex] || images[0] || ''}
            alt={preferSavedAlt(service.imageAlt, getSwsImageAlt(service.name, service.tagline))}
            className="!aspect-auto h-full w-full"
            imageClassName="division-parallax-image object-cover transition-transform duration-700 group-hover:scale-[1.035]"
            fallbackSources={images.filter((_, imageIndex) => imageIndex !== activeIndex)}
            imageSizes="(max-width: 767px) 100vw, 50vw"
            imageWidth={1080}
          />
        </div>
      </a>

      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
        <h3 className="font-editorial text-3xl font-semibold leading-tight text-[#2A0810] sm:text-4xl">{service.name}</h3>
        <button
          type="button"
          onClick={openDetails}
          className="mt-7 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#6F1D3A] px-5 text-sm font-semibold text-white transition hover:bg-[#54152C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2"
        >
          View service
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </article>
  );
};
