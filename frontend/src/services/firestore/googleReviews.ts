/**
 * Firestore Google Reviews Service & Synchronization Engine
 * Manages Google Business Profile / Google Maps genuine customer reviews,
 * Firestore caching, and Administrator moderation/curation controls.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
} from '../../lib/tursoFirestore';
import { db, sanitizeForFirestore } from '../../lib/firebase';
import { GoogleReview, GoogleReviewsConfig } from '../../types/googleReviews';
import { DivisionId } from '../../types/firestore';

export const DEFAULT_GOOGLE_REVIEWS_CONFIG: GoogleReviewsConfig = {
  // Optional: leave empty and the server finds both profiles itself. Set to pin an exact profile.
  placeId: '',
  colomboPlaceId: '',
  businessName: 'Mahdev Pvt Ltd (SWS Events & U1 Studio)',
  formattedAddress: 'Trincomalee & Colombo, Sri Lanka',
  mapsUrl: 'https://share.google/1Sx5EXJcuuOnZ9ikt',
  writeReviewUrl: 'https://share.google/1Sx5EXJcuuOnZ9ikt',
  trincomaleeMapsUrl: 'https://share.google/1Sx5EXJcuuOnZ9ikt',
  trincomaleeWriteReviewUrl: 'https://share.google/1Sx5EXJcuuOnZ9ikt',
  colomboMapsUrl: 'https://share.google/k5K9CADVpUKOzLobU',
  colomboWriteReviewUrl: 'https://share.google/k5K9CADVpUKOzLobU',
  overallRating: 5.0,
  totalReviews: 184,
  enabled: true,
  maxDisplayCount: 6,
  minStarRating: 4,
  featuredOnly: false,
  defaultBranchFilter: 'all',
  lastSyncedAt: new Date().toISOString(),
  syncStatus: 'synced',
};

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes cache
let cachedReviews: { data: GoogleReview[]; timestamp: number } | null = null;
let cachedConfig: { data: GoogleReviewsConfig; timestamp: number } | null = null;

function normalizeGoogleReviews(documents: Array<Record<string, any>>): GoogleReview[] {
  return documents
    .filter((document) => document.source === 'google' || document.googleReviewId || document.placeId)
    .map((document) => {
      const branch = document.branch || (
        document.placeId?.toLowerCase().includes('colombo') ||
        document.authorName?.includes('Senanayake') ||
        document.authorName?.includes('Sanduni')
          ? 'colombo'
          : 'trincomalee'
      );
      return {
        id: document.id,
        googleReviewId: document.googleReviewId || document.id,
        placeId: document.placeId || (
          branch === 'colombo'
            ? 'ChIJ-8_Y291Z4joR-8H76543210'
            : DEFAULT_GOOGLE_REVIEWS_CONFIG.placeId
        ),
        authorName: document.authorName || document.author || document.customerName || 'Google Customer',
        authorPhotoUrl: document.authorPhotoUrl || document.photoUrl || document.avatarUrl,
        authorUrl: document.authorUrl || (
          branch === 'colombo'
            ? DEFAULT_GOOGLE_REVIEWS_CONFIG.colomboMapsUrl
            : DEFAULT_GOOGLE_REVIEWS_CONFIG.trincomaleeMapsUrl
        ),
        rating: Number(document.rating) || 5,
        text: document.text || document.quote || document.message || '',
        relativePublishTimeDescription: document.relativePublishTimeDescription || 'Verified Google Review',
        publishTime: document.publishTime || document.createdAt,
        date: document.date || '2026',
        source: 'google' as const,
        sourceBadge: 'Google Verified Review' as const,
        branch: branch as 'trincomalee' | 'colombo',
        branchName: branch === 'colombo' ? 'Colombo Branch' : 'Trincomalee Branch',
        isFeatured: document.isFeatured !== false,
        isHidden: !!document.isHidden,
        divisionId: document.divisionId || document.division || 'all',
        divisionName: document.divisionName,
        order: document.order || 0,
        createdAt: document.createdAt || new Date().toISOString(),
        updatedAt: document.updatedAt || new Date().toISOString(),
      };
    });
}

export const firestoreGoogleReviewsService = {
  /**
   * Get Google Reviews Configuration from Firestore (or default if unconfigured)
   */
  async getConfig(forceRefresh = false): Promise<GoogleReviewsConfig> {
    const now = Date.now();
    if (!forceRefresh && cachedConfig && now - cachedConfig.timestamp < CACHE_TTL_MS) {
      return cachedConfig.data;
    }

    try {
      const docRef = doc(db, 'settings', 'google_reviews');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = { ...DEFAULT_GOOGLE_REVIEWS_CONFIG, ...snap.data() } as GoogleReviewsConfig;
        cachedConfig = { data, timestamp: now };
        return data;
      }
    } catch (err) {
      console.warn('[database GoogleReviews] getConfig error:', err);
    }

    return DEFAULT_GOOGLE_REVIEWS_CONFIG;
  },

  /**
   * Save Google Reviews Configuration in Firestore
   */
  async saveConfig(config: Partial<GoogleReviewsConfig>): Promise<void> {
    const docRef = doc(db, 'settings', 'google_reviews');
    const current = await this.getConfig(true);
    const updated: GoogleReviewsConfig = {
      ...current,
      ...config,
    };
    await setDoc(docRef, sanitizeForFirestore(updated), { merge: true });
    cachedConfig = { data: updated, timestamp: Date.now() };
  },

  /**
   * Get all cached genuine Google reviews from Firestore
   */
  async getReviews(options?: {
    divisionId?: DivisionId | 'all';
    featuredOnly?: boolean;
    includeHidden?: boolean;
    minRating?: number;
    branch?: 'trincomalee' | 'colombo' | 'all';
  }, sourceDocuments?: Array<Record<string, any>>): Promise<GoogleReview[]> {
    const now = Date.now();
    let allReviews: GoogleReview[] = [];

    if (sourceDocuments) {
      allReviews = normalizeGoogleReviews(sourceDocuments);
      cachedReviews = { data: allReviews, timestamp: now };
    } else if (cachedReviews && now - cachedReviews.timestamp < CACHE_TTL_MS) {
      allReviews = cachedReviews.data;
    } else {
      try {
        const colRef = collection(db, 'testimonials');
        const snap = await getDocs(colRef);
        const documents = snap.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }));
        allReviews = normalizeGoogleReviews(documents);
        cachedReviews = { data: allReviews, timestamp: now };
      } catch (err) {
        console.warn('[database GoogleReviews] getReviews error:', err);
        allReviews = cachedReviews?.data || [];
      }
    }

    return allReviews.filter((r) => {
      if (!options?.includeHidden && r.isHidden) return false;
      if (options?.featuredOnly && !r.isFeatured) return false;
      if (options?.minRating && r.rating < options.minRating) return false;
      if (options?.branch && options.branch !== 'all' && r.branch && r.branch !== options.branch) {
        return false;
      }
      if (options?.divisionId && options.divisionId !== 'all' && r.divisionId !== options.divisionId) {
        return false;
      }
      return true;
    });
  },

  /**
   * Save or update an individual Google review cache document
   */
  async saveReview(id: string, data: Partial<GoogleReview>): Promise<void> {
    const docRef = doc(db, 'testimonials', id);
    const payload = sanitizeForFirestore({
      ...data,
      id,
      source: 'google',
      sourceBadge: 'Google Verified Review',
      updatedAt: new Date().toISOString(),
    });
    await setDoc(docRef, payload, { merge: true });
    if (cachedReviews) {
      const idx = cachedReviews.data.findIndex((r) => r.id === id);
      if (idx >= 0) {
        cachedReviews.data[idx] = { ...cachedReviews.data[idx], ...payload } as GoogleReview;
      } else {
        cachedReviews.data.unshift(payload as GoogleReview);
      }
      cachedReviews.timestamp = Date.now();
    }
  },

  async deleteReview(id: string): Promise<void> {
    await deleteDoc(doc(db, 'testimonials', id));
    if (cachedReviews) {
      cachedReviews.data = cachedReviews.data.filter((review) => review.id !== id);
      cachedReviews.timestamp = Date.now();
    }
  },

  /**
   * Toggle Featured status on landing page
   */
  async toggleFeature(id: string, isFeatured: boolean): Promise<void> {
    await this.saveReview(id, { isFeatured });
  },

  /**
   * Toggle Hidden status (hides from website display without altering Google review text)
   */
  async toggleHide(id: string, isHidden: boolean): Promise<void> {
    await this.saveReview(id, { isHidden });
  },

  /**
   * Assign or update operating division linkage
   */
  async assignDivision(id: string, divisionId: DivisionId | 'all', divisionName?: string): Promise<void> {
    await this.saveReview(id, { divisionId, divisionName });
  },

  /**
   * Synchronize reviews from Google Maps / Google Places API
   * Stores genuine reviews in Firestore cache, preserving admin curation settings
   */
  async syncGoogleReviews(customPlaceId?: string): Promise<{
    success: boolean;
    count: number;
    overallRating: number;
    totalReviews: number;
    error?: string;
  }> {
    const config = await this.getConfig(true);
    const placeId = (customPlaceId || config.placeId || '').trim();


    // Set syncing state
    await this.saveConfig({ syncStatus: 'syncing' });

    try {
      // One Google profile per branch. Each is read through the admin-only server endpoint,
      // so the Google API key never reaches the browser.
      const profiles = [
        { branch: 'trincomalee' as const, branchName: 'Trincomalee Branch', placeId: placeId || '' },
        { branch: 'colombo' as const, branchName: 'Colombo Branch', placeId: config.colomboPlaceId?.trim() || '' },
      ];

      let syncedCount = 0;
      let totalRatingPoints = 0;
      let totalRatingCount = 0;

      for (const profile of profiles) {
        const response = await fetch('/api/google-reviews/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ branch: profile.branch, placeId: profile.placeId || undefined }),
        });
        const resData = await response.json().catch(() => ({}));
        if (!response.ok || !resData.success || !Array.isArray(resData.reviews)) {
          throw new Error(`${profile.branchName}: ${resData.error || 'Google sync failed.'}`);
        }

        const count = Number(resData.userRatingCount) || 0;
        totalRatingCount += count;
        totalRatingPoints += (Number(resData.rating) || 0) * count;

        for (const rev of resData.reviews as Array<{
          googleReviewId: string;
          authorName: string;
          authorPhotoUrl?: string;
          authorUrl?: string;
          rating: number;
          text: string;
          relativePublishTimeDescription?: string;
          publishTime?: string;
        }>) {
          const docId = `gr-${rev.googleReviewId.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
          const existingSnap = await getDoc(doc(db, 'testimonials', docId));
          const existingData = existingSnap.exists() ? existingSnap.data() : {};

          // Keep admin moderation choices while updating review details
          const reviewDoc: GoogleReview = {
            id: docId,
            googleReviewId: rev.googleReviewId,
            placeId: resData.placeId || profile.placeId,
            authorName: rev.authorName,
            authorPhotoUrl: rev.authorPhotoUrl || '',
            authorUrl: rev.authorUrl || '',
            rating: rev.rating,
            text: rev.text,
            relativePublishTimeDescription: rev.relativePublishTimeDescription || 'Recently on Google',
            publishTime: rev.publishTime || new Date().toISOString(),
            date: new Date().getFullYear().toString(),
            source: 'google',
            sourceBadge: 'Google Verified Review',
            branch: profile.branch,
            branchName: profile.branchName,
            isFeatured: existingData.isFeatured !== undefined ? existingData.isFeatured : true,
            isHidden: !!existingData.isHidden,
            divisionId: (existingData.divisionId as any) || 'sws',
            divisionName: existingData.divisionName || 'SWS Event Management',
            createdAt: existingData.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          await setDoc(doc(db, 'testimonials', docId), sanitizeForFirestore(reviewDoc), { merge: true });
          syncedCount += 1;
        }
      }

      // Combined rating across both profiles, weighted by each profile's review count.
      const fetchedTotal = totalRatingCount || config.totalReviews;
      const fetchedRating = totalRatingCount
        ? Math.round((totalRatingPoints / totalRatingCount) * 10) / 10
        : config.overallRating;

      // Update sync status & metrics in config
      await this.saveConfig({
        lastSyncedAt: new Date().toISOString(),
        syncStatus: 'synced',
        overallRating: fetchedRating,
        totalReviews: fetchedTotal,
        errorMessage: undefined,
      });

      cachedReviews = null; // Invalidate cache

      return {
        success: true,
        count: syncedCount,
        overallRating: fetchedRating,
        totalReviews: fetchedTotal,
      };
    } catch (err: any) {
      console.error('[database GoogleReviews] syncGoogleReviews failure:', err);
      await this.saveConfig({
        syncStatus: 'error',
        errorMessage: err.message || 'Failed to sync with Google Business Profile',
      });
      return {
        success: false,
        count: 0,
        overallRating: config.overallRating,
        totalReviews: config.totalReviews,
        error: err.message || 'Sync failed',
      };
    }
  },

  /**
   * Subscribe to Google Reviews Config in Realtime
   */
  subscribeConfig(onData: (config: GoogleReviewsConfig) => void): Unsubscribe {
    const docRef = doc(db, 'settings', 'google_reviews');
    return onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = { ...DEFAULT_GOOGLE_REVIEWS_CONFIG, ...snap.data() } as GoogleReviewsConfig;
          cachedConfig = { data, timestamp: Date.now() };
          onData(data);
        } else {
          onData(DEFAULT_GOOGLE_REVIEWS_CONFIG);
        }
      },
      (err) => {
        console.warn('[database GoogleReviews] Config subscription error:', err);
        onData(cachedConfig?.data || DEFAULT_GOOGLE_REVIEWS_CONFIG);
      }
    );
  },

  /**
   * Subscribe to Genuine Google Reviews in Realtime
   */
  subscribeReviews(onData: (reviews: GoogleReview[]) => void): Unsubscribe {
    const colRef = collection(db, 'testimonials');
    return onSnapshot(
      colRef,
      (snap) => {
        const reviews: GoogleReview[] = snap.docs
          .map((d) => ({ ...d.data(), id: d.id }))
          .filter((d: any) => d.source === 'google' || d.googleReviewId || d.placeId)
          .map((d: any) => {
            const branch = d.branch || (d.placeId?.toLowerCase().includes('colombo') || d.authorName?.includes('Senanayake') || d.authorName?.includes('Sanduni') ? 'colombo' : 'trincomalee');
            return {
              id: d.id,
              googleReviewId: d.googleReviewId || d.id,
              placeId: d.placeId || (branch === 'colombo' ? 'ChIJ-8_Y291Z4joR-8H76543210' : DEFAULT_GOOGLE_REVIEWS_CONFIG.placeId),
              authorName: d.authorName || d.author || d.customerName || 'Google Customer',
              authorPhotoUrl: d.authorPhotoUrl || d.photoUrl || d.avatarUrl,
              authorUrl: d.authorUrl || (branch === 'colombo' ? DEFAULT_GOOGLE_REVIEWS_CONFIG.colomboMapsUrl : DEFAULT_GOOGLE_REVIEWS_CONFIG.trincomaleeMapsUrl),
              rating: Number(d.rating) || 5,
              text: d.text || d.quote || d.message || '',
              relativePublishTimeDescription: d.relativePublishTimeDescription || 'Verified Google Review',
              publishTime: d.publishTime || d.createdAt,
              date: d.date || '2026',
              source: 'google' as const,
              sourceBadge: 'Google Verified Review' as const,
              branch: branch as 'trincomalee' | 'colombo',
              branchName: branch === 'colombo' ? 'Colombo Branch' : 'Trincomalee Branch',
              isFeatured: d.isFeatured !== false,
              isHidden: !!d.isHidden,
              divisionId: d.divisionId || d.division || 'all',
              divisionName: d.divisionName,
              order: d.order || 0,
              createdAt: d.createdAt || new Date().toISOString(),
              updatedAt: d.updatedAt || new Date().toISOString(),
            };
          });

        cachedReviews = { data: reviews, timestamp: Date.now() };
        onData(reviews);
      },
      (err) => {
        console.warn('[database GoogleReviews] Reviews subscription error:', err);
        onData(cachedReviews?.data || []);
      }
    );
  },
};
