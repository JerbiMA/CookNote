import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Ingredient } from '@/types/recipe';
import type { ShoppingItem } from '@/types/shopping';
import { mmkvStorage } from '@/store/storage';

type ShoppingState = {
  itemsByUser: Record<string, ShoppingItem[]>;
  addRecipe: (userId: string, recipeId: string, title: string, ingredients: Ingredient[]) => void;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clear: (userId: string) => void;
};

export const useShoppingStore = create<ShoppingState>()(persist((set) => ({
  itemsByUser: {},
  addRecipe: (userId, recipeId, recipeTitle, ingredients) => set((state) => {
    const items = ingredients.map((ingredient, index) => ({
      id: `${recipeId}-${Date.now()}-${index}`, recipeId, recipeTitle,
      ingredientName: ingredient.name, quantity: ingredient.quantity,
      unit: ingredient.unit, checked: false,
    }));
    return { itemsByUser: { ...state.itemsByUser, [userId]: [...(state.itemsByUser[userId] ?? []), ...items] } };
  }),
  toggleItem: (userId, itemId) => set((state) => ({
    itemsByUser: {
      ...state.itemsByUser,
      [userId]: (state.itemsByUser[userId] ?? []).map((item) => item.id === itemId ? { ...item, checked: !item.checked } : item),
    },
  })),
  removeChecked: (userId) => set((state) => ({
    itemsByUser: { ...state.itemsByUser, [userId]: (state.itemsByUser[userId] ?? []).filter((item) => !item.checked) },
  })),
  clear: (userId) => set((state) => ({ itemsByUser: { ...state.itemsByUser, [userId]: [] } })),
}), { name: 'cooknote-shopping-v1', storage: createJSONStorage(() => mmkvStorage) }));

export function getShoppingSummary(items: ShoppingItem[]) {
  return {
    total: items.length,
    purchased: items.filter((item) => item.checked).length,
  };
}
