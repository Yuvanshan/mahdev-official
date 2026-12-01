import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  onSnapshot,
  serverTimestamp,
} from '../../lib/tursoFirestore';
import { db, sanitizeForFirestore } from '../../lib/firebase';

export type StatisticDivisionId = 'mahdev' | 'sws' | 'u1' | 'it' | 'travels' | 'mart';
export type StatisticCalculationMode = 'manual' | 'publishedProjects' | 'yearsSince';

export interface FirestoreStatistic {
  id: string;
  label: string;
  value: string;
  prefix?: string;
  suffix?: string;
  subtext?: string;
  order: number;
  isActive: boolean;
  divisionId: StatisticDivisionId | string;
  calculationMode?: StatisticCalculationMode;
  startDate?: string;
  isPublished?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const COLLECTION_NAME = 'statistics';

export const firestoreStatisticsService = {
  async getStatistics(): Promise<FirestoreStatistic[]> {
    const snapshot = await getDocs(collection(db, COLLECTION_NAME));
    return snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() } as FirestoreStatistic))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  },

  async saveStatistic(id: string, data: Partial<FirestoreStatistic>): Promise<void> {
    if (!id.trim() || !data.divisionId || !data.label?.trim()) {
      throw new Error('A division and metric label are required.');
    }
    if (data.calculationMode === 'yearsSince' && !data.startDate) {
      throw new Error('A start date is required for experience metrics.');
    }
    const docRef = doc(db, COLLECTION_NAME, id);
    const sanitized = sanitizeForFirestore({
      ...data,
      id,
      updatedAt: serverTimestamp(),
    });
    await setDoc(docRef, sanitized, { merge: true });
  },

  async deleteStatistic(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  },

  subscribeStatistics(
    callback: (stats: FirestoreStatistic[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    const q = query(collection(db, COLLECTION_NAME));
    return onSnapshot(
      q,
      (snapshot) => {
        const stats = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() } as FirestoreStatistic))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        callback(stats);
      },
      (err) => {
        console.warn(`[FirestoreStatistics] Snapshot listener error:`, err);
        onError?.(err);
      }
    );
  },
};
