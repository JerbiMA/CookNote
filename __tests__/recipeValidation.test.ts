import type { NewRecipe } from '@/types/recipe';
import { validateRecipeDraft } from '@/utils/validators';

const validRecipe: NewRecipe = {
  title: 'Soupe',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: null,
  ingredients: [{ name: 'Carotte', quantity: 2, unit: 'pièces' }],
  steps: ['Couper les carottes.'],
};

describe('validateRecipeDraft', () => {
  it('accepts a complete recipe with positive finite quantities', () => {
    expect(validateRecipeDraft(validRecipe)).toBeNull();
  });

  it('rejects non-finite quantities, including NaN', () => {
    const invalidRecipe = {
      ...validRecipe,
      ingredients: [{ ...validRecipe.ingredients[0]!, quantity: Number.NaN }],
    };

    expect(validateRecipeDraft(invalidRecipe)).toContain('quantité numérique');
  });

  it('rejects drafts without an ingredient or a non-empty step', () => {
    expect(validateRecipeDraft({ ...validRecipe, ingredients: [] })).toContain('ingrédient');
    expect(validateRecipeDraft({ ...validRecipe, steps: ['  '] })).toContain('étape');
  });
});
