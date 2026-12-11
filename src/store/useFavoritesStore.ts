import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/store/storage';

type FavoritesState = {
  idsByUser: Record<string, string[]>;
  toggle: (userId: string, recipeId: string) => void;
};

export const useFavoritesStore = create<FavoritesState>()(persist((set) => ({
  idsByUser: {},
  toggle: (userId, recipeId) => set((state) => {
    const ids = state.idsByUser[userId] ?? [];
    const next = ids.includes(recipeId) ? ids.filter((id) => id !== recipeId) : [...ids, recipeId];
    return { idsByUser: { ...state.idsByUser, [userId]: next } };
  }),
}), { name: 'cooknote-favorites-v1', storage: createJSONStorage(() => mmkvStorage) }));
