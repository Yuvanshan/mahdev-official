import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc, Unsubscribe } from '../../lib/tursoFirestore';
import { db, sanitizeForFirestore } from '../../lib/firebase';
import type { StatisticDivisionId } from './statistics';

export type SocialPlatformId = 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'tiktok' | 'whatsapp';

export interface FirestoreSocialLink {
  id: string;
  divisionId: StatisticDivisionId;
  platform: SocialPlatformId;
  url: string;
  isActive: boolean;
  isPublished: boolean;
  order: number;
  updatedAt?: unknown;
}

const COLLECTION_NAME = 'socialLinks';

export function isValidSocialUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export const firestoreSocialLinksService = {
  async getSocialLinks(): Promise<FirestoreSocialLink[]> {
    const snapshot = await getDocs(collection(db, COLLECTION_NAME));
    return snapshot.docs.map((document) => ({
      ...document.data(),
      id: document.id,
    } as FirestoreSocialLink));
  },

  async saveSocialLink(id: string, data: Omit<FirestoreSocialLink, 'id'>): Promise<void> {
    if (!id.trim() || !data.divisionId || !data.platform || !isValidSocialUrl(data.url)) {
      throw new Error('Choose a division and platform, then enter a valid http(s) URL.');
    }
    await setDoc(
      doc(db, COLLECTION_NAME, id),
      sanitizeForFirestore({ ...data, id, url: new URL(data.url.trim()).href, updatedAt: new Date().toISOString() }),
      { merge: true }
    );
  },

  async deleteSocialLink(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  },

  subscribeSocialLinks(onData: (links: FirestoreSocialLink[]) => void, onError?: (error: Error) => void): Unsubscribe {
    return onSnapshot(
      collection(db, COLLECTION_NAME),
      (snapshot) => onData(snapshot.docs.map((document) => ({ ...document.data(), id: document.id } as FirestoreSocialLink))),
      (error) => {
        console.error('[SocialLinks] Could not subscribe to social profiles:', error);
        onError?.(error);
      }
    );
  },
};
