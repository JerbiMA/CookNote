import type { Ingredient } from '@/types/recipe';

export function scaleQuantity(
  ingredient: Ingredient,
  originalServings: number,
  targetServings: number,
): Ingredient {
  if (originalServings <= 0 || targetServings <= 0) {
    throw new RangeError('Le nombre de portions doit être supérieur à zéro.');
  }

  return {
    ...ingredient,
    quantity: (ingredient.quantity * targetServings) / originalServings,
  };
}
