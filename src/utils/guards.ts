import type { Category, Difficulty, Ingredient, Recipe } from '@/types/recipe';

const categories: readonly Category[] = [
  'entree',
  'plat',
  'dessert',
  'boisson',
  'snack',
];

const difficulties: readonly Difficulty[] = ['facile', 'moyen', 'difficile'];

function isIngredient(value: unknown): value is Ingredient {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const ingredient = value as Record<string, unknown>;
  return (
    typeof ingredient.name === 'string' &&
    typeof ingredient.quantity === 'number' &&
    Number.isFinite(ingredient.quantity) &&
    typeof ingredient.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const recipe = value as Record<string, unknown>;
  return (
    typeof recipe.id === 'string' &&
    typeof recipe.title === 'string' &&
    typeof recipe.category === 'string' &&
    categories.includes(recipe.category as Category) &&
    typeof recipe.difficulty === 'string' &&
    difficulties.includes(recipe.difficulty as Difficulty) &&
    typeof recipe.durationMin === 'number' &&
    Number.isFinite(recipe.durationMin) &&
    typeof recipe.servings === 'number' &&
    Number.isFinite(recipe.servings) &&
    (typeof recipe.image === 'string' || recipe.image === null) &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.every(isIngredient) &&
    Array.isArray(recipe.steps) &&
    recipe.steps.every((step: unknown) => typeof step === 'string') &&
    (recipe.createdByUserId === undefined ||
      typeof recipe.createdByUserId === 'string')
  );
}
