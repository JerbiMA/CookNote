import recipeData from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types/recipe';
import { isRecipe } from '@/utils/guards';

export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l'identifiant « ${recipeId} ».`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class InvalidRecipeCatalogError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidRecipeCatalogError';
  }
}

export class SimulatedRecipeRequestError extends Error {
  constructor() {
    super('Erreur simulée pendant le chargement des recettes.');
    this.name = 'SimulatedRecipeRequestError';
  }
}

let simulateErrors = false;
let requestCount = 0;

export function setSimulateRecipeErrors(enabled: boolean): void {
  simulateErrors = enabled;
  requestCount = 0;
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function getCatalogue(): Recipe[] {
  const data: unknown = recipeData;
  if (!Array.isArray(data)) {
    throw new InvalidRecipeCatalogError('Le catalogue doit être une liste de recettes.');
  }

  const recipes: Recipe[] = [];
  for (const [index, item] of (data as unknown[]).entries()) {
    if (!isRecipe(item)) {
      throw new InvalidRecipeCatalogError(
        `La recette à la position ${index + 1} ne respecte pas le format attendu.`,
      );
    }
    recipes.push(item);
  }
  return recipes;
}

async function request<T>(read: () => T): Promise<T> {
  const delayMs = 300 + Math.floor(Math.random() * 501);
  await delay(delayMs);

  if (simulateErrors) {
    requestCount += 1;
    if (requestCount % 3 === 0) {
      throw new SimulatedRecipeRequestError();
    }
  }

  return read();
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return request(() => getCatalogue());
  },

  async getById(id: string): Promise<Recipe> {
    return request(() => {
      const recipe = getCatalogue().find((item) => item.id === id);
      if (recipe === undefined) {
        throw new RecipeNotFoundError(id);
      }
      return recipe;
    });
  },

  getByCategory(category: Category): Promise<Recipe[]> {
    return request(() => getCatalogue().filter((item) => item.category === category));
  },

  search(text: string): Promise<Recipe[]> {
    const query = normalizeText(text);
    return request(() => {
      if (query.length === 0) {
        return getCatalogue();
      }

      return getCatalogue().filter((recipe) => {
        const matchesTitle = normalizeText(recipe.title).includes(query);
        const matchesIngredient = recipe.ingredients.some((ingredient) =>
          normalizeText(ingredient.name).includes(query),
        );
        return matchesTitle || matchesIngredient;
      });
    });
  },

  getRandom(): Promise<Recipe> {
    return request(() => {
      const recipes = getCatalogue();
      const recipe = recipes[Math.floor(Math.random() * recipes.length)];
      if (recipe === undefined) {
        throw new InvalidRecipeCatalogError('Le catalogue ne contient aucune recette.');
      }
      return recipe;
    });
  },
};
