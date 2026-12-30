import React, { useEffect, useState } from 'react';
import { cmsService } from '../../services/cmsService';
import type { CmsPage } from '../../types/cms';
import { CmsPageView } from '../../views/CmsPageView';
import { showsOnSws } from '../../utils/blogPlacement';
import { ListingCard, ListingLayout } from './Listing';
import { pageHref } from './nav';

const readSlug = () => new URLSearchParams(window.location.search).get('post');

/** Published blog posts from the admin portal; a post opens inside the SWS site (?post=slug). */
export const BlogPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const [posts, setPosts] = useState<CmsPage[]>([]);
  const [slug, setSlug] = useState(readSlug);

  useEffect(() => {
    const load = () => setPosts(
      cmsService
        .getAll<CmsPage>('pages')
        .filter((page) => page.category === 'insights' && page.isPublished && !page.isDeleted && showsOnSws(page))
        .sort((a, b) => (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt)),
    );
    const unsubscribe = cmsService.subscribe('pages', load);
    load();
    // Force a fetch: a cached list may be empty or miss new posts.
    void cmsService.loadPublicCollections(true).catch((error) => console.error('[SWS blog] Could not load posts:', error));
    const sync = () => setSlug(readSlug());
    window.addEventListener('popstate', sync);
    return () => {
      unsubscribe();
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const open = (next: string | null) => {
    window.history.pushState(window.history.state, '', next ? `${pageHref('blog')}?post=${encodeURIComponent(next)}` : pageHref('blog'));
    setSlug(next);
    window.scrollTo(0, 0);
  };

  if (slug) {
    return (
      <div className="sws-listing">
        <div className="sws-container">
          <div className="sws-chips"><button type="button" onClick={() => open(null)}>All posts</button></div>
          <CmsPageView slug={`blog/${slug}`} onNavigate={onNavigate} />
        </div>
      </div>
    );
  }

  return (
    <ListingLayout title="Blog" crumb="Blog" categories={[]}>
      {posts.length === 0 && <p className="sws-empty" role="status">No blog posts are published yet.</p>}
      <div className="sws-lgrid">
        {posts.map((post) => (
          <ListingCard key={post.id} title={post.title} src={post.heroImageUrl || ''} alt={post.title} onOpen={() => open(post.slug)} />
        ))}
      </div>
    </ListingLayout>
  );
};
