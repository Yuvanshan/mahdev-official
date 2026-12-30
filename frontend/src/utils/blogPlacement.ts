import { getDivisionSiteUrl } from '../../../shared/config/divisionSites';
import { CANONICAL_SITE_ORIGIN } from '../../../shared/config/site';
import type { CmsPage } from '../types/cms';

/** Where a blog post is listed. Stored in `divisionId`; empty means both sites. */
export const BLOG_PLACEMENTS = [
  { value: '', label: 'Main site and SWS site' },
  { value: 'sws', label: 'SWS site only' },
  { value: 'corporate', label: 'Main site only' },
] as const;

export type BlogPlacement = (typeof BLOG_PLACEMENTS)[number]['value'];

export const showsOnSws = (post: Pick<CmsPage, 'divisionId'>) => post.divisionId !== 'corporate';
export const showsOnMain = (post: Pick<CmsPage, 'divisionId'>) => post.divisionId !== 'sws';

/** The text before the slug in a post's public address. The SWS site opens posts with ?post=. */
export const blogUrlPrefix = (placement: BlogPlacement = '') =>
  placement === 'sws'
    ? `${getDivisionSiteUrl('sws').replace(/\/+$/, '')}/blog?post=`
    : `${CANONICAL_SITE_ORIGIN}/blog/`;
