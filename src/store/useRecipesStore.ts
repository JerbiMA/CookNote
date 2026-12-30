import { create } from 'zustand';
import type { Category, Recipe } from '@/types/recipe';
import { recipeRepository, setSimulateRecipeErrors } from '@/repositories/recipeRepository';
import type { RequestStatus } from '@/store/useAuthStore';

type RecipeListRequest =
  | { type: 'all' }
  | { type: 'category'; category: Category }
  | { type: 'search'; text: string };

type RecipesState = {
  catalog: Recipe[];
  recipes: Recipe[];
  dailyRecipe: Recipe | null;
  status: RequestStatus;
  error: string | null;
  dailyStatus: RequestStatus;
  dailyError: string | null;
  lastRequest: RecipeListRequest | null;
  simulateErrors: boolean;
  loadAll: () => Promise<void>;
  loadByCategory: (category: Category) => Promise<void>;
  search: (text: string) => Promise<void>;
  loadRandom: () => Promise<void>;
  retry: () => Promise<void>;
  retryRandom: () => Promise<void>;
  setSimulateErrors: (enabled: boolean) => void;
};

let latestListRequestId = 0;
let latestCatalogRequestId = 0;
let latestRandomRequestId = 0;

export const useRecipesStore = create<RecipesState>()((set, get) => {
  const runListRequest = async (request: RecipeListRequest): Promise<void> => {
    const requestId = ++latestListRequestId;
    const catalogRequestId =
      request.type === 'all' ? ++latestCatalogRequestId : null;
    set({ status: 'loading', error: null, lastRequest: request });

    try {
      switch (request.type) {
        case 'all': {
          const recipes = await recipeRepository.getAll();
          if (catalogRequestId === latestCatalogRequestId) {
            set({ catalog: recipes });
          }
          if (requestId === latestListRequestId) {
            set({ recipes, status: 'success', error: null });
          }
          break;
        }
        case 'category': {
          const recipes = await recipeRepository.getByCategory(request.category);
          if (requestId === latestListRequestId) {
            set({ recipes, status: 'success', error: null });
          }
          break;
        }
        case 'search': {
          const recipes = await recipeRepository.search(request.text);
          if (requestId === latestListRequestId) {
            set({ recipes, status: 'success', error: null });
          }
          break;
        }
      }
    } catch (error: unknown) {
      if (requestId === latestListRequestId) {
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

  const runRandomRequest = async (): Promise<void> => {
    const requestId = ++latestRandomRequestId;
    set({ dailyStatus: 'loading', dailyError: null });

    try {
      const dailyRecipe = await recipeRepository.getRandom();
      if (requestId === latestRandomRequestId) {
        set({ dailyRecipe, dailyStatus: 'success', dailyError: null });
      }
    } catch (error: unknown) {
      if (requestId === latestRandomRequestId) {
        set({
          dailyStatus: 'error',
          dailyError:
            error instanceof Error
              ? error.message
              : 'Impossible de charger la recette du jour. Réessayez.',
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
    dailyStatus: 'idle',
    dailyError: null,
    lastRequest: null,
    simulateErrors: false,
    loadAll: () => runListRequest({ type: 'all' }),
    loadByCategory: (category) => runListRequest({ type: 'category', category }),
    search: (text) => runListRequest({ type: 'search', text }),
    loadRandom: runRandomRequest,
    retry: () => {
      const { lastRequest } = get();
      return lastRequest === null
        ? Promise.resolve()
        : runListRequest(lastRequest);
    },
    retryRandom: runRandomRequest,
    setSimulateErrors: (enabled) => {
      setSimulateRecipeErrors(enabled);
      set({ simulateErrors: enabled });
    },
  };
});
