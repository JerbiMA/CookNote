import { create } from 'zustand';
import type { Category, Recipe } from '@/types/recipe';
import { recipeRepository, setSimulateRecipeErrors } from '@/repositories/recipeRepository';
import type { RequestStatus } from '@/store/useAuthStore';

type RecipeLoadRequest =
  | { type: 'all' }
  | { type: 'category'; category: Category }
  | { type: 'search'; text: string }
  | { type: 'random' };

type RecipesState = {
  catalog: Recipe[];
  recipes: Recipe[];
  dailyRecipe: Recipe | null;
  status: RequestStatus;
  error: string | null;
  lastRequest: RecipeLoadRequest | null;
  simulateErrors: boolean;
  loadAll: () => Promise<void>;
  loadByCategory: (category: Category) => Promise<void>;
  search: (text: string) => Promise<void>;
  loadRandom: () => Promise<void>;
  retry: () => Promise<void>;
  setSimulateErrors: (enabled: boolean) => void;
};

let latestRequestId = 0;

export const useRecipesStore = create<RecipesState>()((set, get) => {
  const runRequest = async (request: RecipeLoadRequest): Promise<void> => {
    const requestId = ++latestRequestId;
    set({ status: 'loading', error: null, lastRequest: request });

    try {
      switch (request.type) {
        case 'all': {
          const recipes = await recipeRepository.getAll();
          if (requestId === latestRequestId) {
            set({ catalog: recipes, recipes, status: 'success', error: null });
          }
          break;
        }
        case 'category': {
          const recipes = await recipeRepository.getByCategory(request.category);
          if (requestId === latestRequestId) {
            set({ recipes, status: 'success', error: null });
          }
          break;
        }
        case 'search': {
          const recipes = await recipeRepository.search(request.text);
          if (requestId === latestRequestId) {
            set({ recipes, status: 'success', error: null });
          }
          break;
        }
        case 'random': {
          const dailyRecipe = await recipeRepository.getRandom();
          if (requestId === latestRequestId) {
            set({ dailyRecipe, status: 'success', error: null });
          }
          break;
        }
      }
    } catch (error: unknown) {
      if (requestId === latestRequestId) {
        set({
          status: 'error',
          error:
            error instanceof Error
              ? error.message
              : 'Impossible de charger les recettes. Réessayez.',
        });
      }
    }
  };

  return {
    catalog: [],
    recipes: [],
    dailyRecipe: null,
    status: 'idle',
    error: null,
    lastRequest: null,
    simulateErrors: false,
    loadAll: () => runRequest({ type: 'all' }),
    loadByCategory: (category) => runRequest({ type: 'category', category }),
    search: (text) => runRequest({ type: 'search', text }),
    loadRandom: () => runRequest({ type: 'random' }),
    retry: () => {
      const { lastRequest } = get();
      return lastRequest === null ? Promise.resolve() : runRequest(lastRequest);
    },
    setSimulateErrors: (enabled) => {
      setSimulateRecipeErrors(enabled);
      set({ simulateErrors: enabled });
    },
  };
});
