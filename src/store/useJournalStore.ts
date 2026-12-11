import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/store/storage';
import type { JournalEntry } from '@/types/journal';

type NewJournalEntry = Omit<JournalEntry, 'id'>;

type JournalState = {
  entriesByUser: Record<string, JournalEntry[]>;
  add: (userId: string, entry: NewJournalEntry) => string;
  remove: (userId: string, entryId: string) => void;
};

export const useJournalStore = create<JournalState>()(persist((set) => ({
  entriesByUser: {},
  add: (userId, entry) => {
    const id = `journal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      entriesByUser: {
        ...state.entriesByUser,
        [userId]: [{ ...entry, id }, ...(state.entriesByUser[userId] ?? [])],
      },
    }));
    return id;
  },
  remove: (userId, entryId) => set((state) => ({
    entriesByUser: {
      ...state.entriesByUser,
      [userId]: (state.entriesByUser[userId] ?? []).filter((entry) => entry.id !== entryId),
    },
  })),
}), { name: 'cooknote-journal-v1', storage: createJSONStorage(() => mmkvStorage) }));

export function selectAverageRating(state: JournalState, userId: string): number {
  const entries = state.entriesByUser[userId] ?? [];
  if (entries.length === 0) return 0;
  return entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length;
}
