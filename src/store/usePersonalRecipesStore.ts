import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { NewRecipe, Recipe } from '@/types/recipe';
import { mmkvStorage } from '@/store/storage';

type PersonalRecipesState = {
  recipesByUser: Record<string, Recipe[]>;
  save: (userId: string, recipe: NewRecipe, recipeId?: string) => string;
  remove: (userId: string, recipeId: string) => void;
};

export const usePersonalRecipesStore = create<PersonalRecipesState>()(persist((set) => ({
  recipesByUser: {},
  save: (userId, recipe, recipeId) => {
    const id = recipeId ?? `custom-${Date.now()}`;
    const saved: Recipe = { ...recipe, id, createdByUserId: userId };
    set((state) => {
      const current = state.recipesByUser[userId] ?? [];
      const exists = current.some((item) => item.id === id);
      return { recipesByUser: { ...state.recipesByUser, [userId]: exists ? current.map((item) => item.id === id ? saved : item) : [...current, saved] } };
    });
    return id;
  },
  remove: (userId, recipeId) => set((state) => ({ recipesByUser: { ...state.recipesByUser, [userId]: (state.recipesByUser[userId] ?? []).filter((recipe) => recipe.id !== recipeId) } })),
}), { name: 'cooknote-personal-recipes-v1', storage: createJSONStorage(() => mmkvStorage) }));
