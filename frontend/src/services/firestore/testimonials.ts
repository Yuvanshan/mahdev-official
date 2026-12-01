/**
 * Firestore Testimonials Repository
 * Phase 23 - Real Firestore Data Integration
 */

import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  Unsubscribe,
} from '../../lib/tursoFirestore';
import { db, sanitizeForFirestore } from '../../lib/firebase';
import { FirestoreTestimonial, DivisionId } from '../../types/firestore';
import { isSameDivision } from './divisions';

const CACHE_TTL_MS = 1000 * 60 * 20;
let cachedTestimonials: { data: FirestoreTestimonial[]; timestamp: number } | null = null;

export function getDefaultTestimonials(): FirestoreTestimonial[] {
  // Phase 60: Real Data Architecture - Zero fake testimonials by default.
  // Testimonials are populated directly through Firestore or Admin Portal.
  return [];
}

export const firestoreTestimonialsService = {
  async getTestimonials(division?: DivisionId | 'all' | 'mahdev', forceRefresh = false): Promise<FirestoreTestimonial[]> {
    const now = Date.now();
    let allTestimonials: FirestoreTestimonial[] = [];

    if (!forceRefresh && cachedTestimonials && now - cachedTestimonials.timestamp < CACHE_TTL_MS) {
      allTestimonials = cachedTestimonials.data;
    } else {
      const snap = await getDocs(collection(db, 'testimonials'));
      allTestimonials = snap.docs.map((d) => ({ ...d.data(), id: d.id })) as FirestoreTestimonial[];
      cachedTestimonials = { data: allTestimonials, timestamp: now };
    }

    if (division && division !== 'all') return allTestimonials.filter((item) => matchesDivision(item, division));
    return allTestimonials;
  },

  async saveTestimonial(id: string, data: Partial<FirestoreTestimonial>): Promise<void> {
    const docRef = doc(db, 'testimonials', id);
    const payload = sanitizeForFirestore({ ...data, id });
    await setDoc(docRef, payload, { merge: true });
    if (cachedTestimonials) {
      const idx = cachedTestimonials.data.findIndex((t) => t.id === id);
      if (idx >= 0) {
        cachedTestimonials.data[idx] = { ...cachedTestimonials.data[idx], ...payload } as FirestoreTestimonial;
      } else {
        cachedTestimonials.data.unshift(payload as FirestoreTestimonial);
      }
      cachedTestimonials.timestamp = Date.now();
    }
  },

  async deleteTestimonial(id: string): Promise<void> {
    const docRef = doc(db, 'testimonials', id);
    await deleteDoc(docRef);
    if (cachedTestimonials) {
      cachedTestimonials.data = cachedTestimonials.data.filter((t) => t.id !== id);
    }
  },

  async toggleFeature(id: string, isFeatured: boolean): Promise<void> {
    await this.saveTestimonial(id, { isFeatured });
  },

  async toggleHide(id: string, isHidden: boolean): Promise<void> {
    await this.saveTestimonial(id, { isHidden });
  },

  async assignDivision(id: string, divisionId: string, divisionName?: string): Promise<void> {
    await this.saveTestimonial(id, { divisionId, division: divisionId, divisionName });
  },

  subscribeTestimonials(
    onDataOrDivision: ((data: FirestoreTestimonial[]) => void) | DivisionId | 'all' | 'mahdev' | undefined,
    onDataCallback?: (data: FirestoreTestimonial[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    const division = typeof onDataOrDivision === 'string' ? onDataOrDivision : undefined;
    const onData = typeof onDataOrDivision === 'function' ? onDataOrDivision : onDataCallback || (() => {});

    const colRef = collection(db, 'testimonials');
    return onSnapshot(
      colRef,
      (snap) => {
        const allData = snap.docs.map((d) => ({ ...d.data(), id: d.id })) as FirestoreTestimonial[];
        cachedTestimonials = { data: allData, timestamp: Date.now() };
        let data = allData;
        if (division && division !== 'all') {
          data = data.filter((item) => matchesDivision(item, division));
        }
        onData(data);
      },
      (err) => {
        console.warn('[database Testimonials] Listener error:', err);
        onError?.(err);
      }
    );
  },
};

function matchesDivision(testimonial: FirestoreTestimonial, division: DivisionId | 'mahdev'): boolean {
  const assignedDivision = testimonial.divisionId || testimonial.division;
  if (division === 'mahdev') return assignedDivision === 'mahdev' || assignedDivision === 'main';
  return isSameDivision(assignedDivision, division);
}
