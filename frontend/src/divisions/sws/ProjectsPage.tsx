import React from 'react';
import type { SWSGalleryItem, SWSService } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { DivisionFilterBar, DivisionFilterEmptyState, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { pageHref, swsProjectHref } from './nav';
import { buildCategories, ListingLayout } from './Listing';

interface ProjectsPageProps {
  items: SWSGalleryItem[];
  services?: SWSService[];
  projectId?: string;
}

function relatedService(item: SWSGalleryItem, services: SWSService[] = []): SWSService | undefined {
  const terms = `${item.title} ${item.category}`.toLowerCase().split(/[^a-z0-9]+/)
    .map((term) => term.replace(/s$/, ''))
    .filter((term) => term.length > 4 && !['decoration', 'decorations', 'service', 'services'].includes(term));
  return services.find((service) => {
    const text = `${service.name} ${service.category}`.toLowerCase();
    return terms.some((term) => text.includes(term));
  });
}

const ProjectCard: React.FC<{ item: SWSGalleryItem; loading: 'eager' | 'lazy' }> = ({ item, loading }) => (
  <article className="sws-project-card">
    <a className="sws-project-card__image" href={swsProjectHref(item.id)} aria-label={`View project: ${item.title}`}>
      <OptimizedImage
        src={item.imageUrl}
        alt={preferSavedAlt(item.imageAlt, getSwsImageAlt(item.title, item.category))}
        loading={loading}
        fetchPriority={loading === 'eager' ? 'high' : undefined}
        decoding="async"
        sizes="(max-width: 700px) 100vw, 33vw"
      />
    </a>
    <div className="sws-project-card__body">
      <span className="sws-project-card__category">{item.category}</span>
      <h2><a href={swsProjectHref(item.id)}>{item.title}</a></h2>
      {item.description && <p>{item.description}</p>}
      {(item.location || item.year) && (
        <p className="sws-project-card__meta">{[item.location, item.year].filter(Boolean).join(' · ')}</p>
      )}
      <a className="sws-project-card__link" href={swsProjectHref(item.id)}>View project</a>
    </div>
  </article>
);

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ items, services = [], projectId }) => {
  const filtered = useDivisionFilteredItems('sws-projects', items, (item) => ({
    title: item.title,
    category: item.category,
    text: [item.location, item.year, item.description, ...item.tags].join(' '),
  }));
  const categories = buildCategories(items.map((item) => ({ category: item.category, image: item.imageUrl })));

  if (projectId) {
    const item = items.find((entry) => entry.id === projectId);
    if (!item) {
      return (
        <div className="sws-listing">
          <div className="sws-container">
            <nav className="sws-crumb" aria-label="Breadcrumb">
              <a href={pageHref('home')}>Home</a><span aria-hidden="true">/</span><a href={pageHref('projects')}>Our Projects</a>
            </nav>
            <h1 className="sws-listing__title">Project not found</h1>
            <p className="sws-empty">This SWS project is not available. Browse the current project gallery for published work.</p>
            <a className="sws-cta" href={pageHref('projects')}>View SWS Projects</a>
          </div>
        </div>
      );
    }

    const service = relatedService(item, services);
    const images = (item.images?.length ? item.images : [item.imageUrl]).filter(Boolean);
    return (
      <div className="sws-listing sws-project-detail">
        <div className="sws-container">
          <nav className="sws-crumb" aria-label="Breadcrumb">
            <a href={pageHref('home')}>Home</a>
            <span aria-hidden="true">/</span>
            <a href={pageHref('projects')}>Our Projects</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{item.title}</span>
          </nav>
          <h1 className="sws-listing__title">{item.title}</h1>
          <p className="sws-project-detail__meta">
            {[item.category, item.location, item.year].filter(Boolean).join(' · ')}
          </p>
          {item.description && <p className="sws-project-detail__description">{item.description}</p>}
          {images.length > 0 && (
            <div className="sws-project-detail__images">
              {images.map((image, index) => (
                <OptimizedImage
                  key={`${item.id}-${image}`}
                  src={image}
                  alt={preferSavedAlt(item.imageAlt, getSwsImageAlt(item.title, item.category, `image ${index + 1}`))}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : undefined}
                  decoding="async"
                  sizes="(max-width: 700px) 100vw, 50vw"
                />
              ))}
            </div>
          )}
          {service && (
            <p className="sws-project-detail__related">
              Related service: <a href={`${pageHref('services')}?search=${encodeURIComponent(service.name)}`}>{service.name}</a>
            </p>
          )}
          <div className="sws-project-detail__actions">
            <a
              className="sws-cta"
              href={getDivisionWhatsAppUrl('sws', `I would like to enquire about the ${item.title} event decoration project.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ask SWS about this project on WhatsApp
            </a>
            <a href={pageHref('contact')}>Contact SWS Event Management</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ListingLayout title="Our Projects" crumb="Our Projects" categories={categories}>
      <p className="sws-projects-intro">Published examples of event decoration and styling by SWS Event Management.</p>
      <DivisionFilterBar placeholder="Search SWS projects..." background="subtle" />
      {filtered.length > 0 ? (
        <div className="sws-projects-grid">
          {filtered.map((item, index) => <ProjectCard key={item.id} item={item} loading={index < 2 ? 'eager' : 'lazy'} />)}
        </div>
      ) : (
        <DivisionFilterEmptyState label="projects" />
      )}
    </ListingLayout>
  );
};
