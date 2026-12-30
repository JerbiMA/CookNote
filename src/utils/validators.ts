import type { NewRecipe } from '@/types/recipe';

export function validateEmail(email: string): string | null {
  const normalizedEmail = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ? null
    : 'Saisissez une adresse e-mail valide.';
}

export function validatePassword(password: string): string | null {
  return password.length >= 8
    ? null
    : 'Le mot de passe doit contenir au moins 8 caractères.';
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  return password === confirmation ? null : 'Les mots de passe ne correspondent pas.';
}

export function validateRecipeDraft(recipe: NewRecipe): string | null {
  if (recipe.title.trim().length === 0) {
    return 'Saisissez un titre.';
  }
  if (!Number.isFinite(recipe.durationMin) || recipe.durationMin <= 0) {
    return 'La durée doit être un nombre supérieur à zéro.';
  }
  if (!Number.isInteger(recipe.servings) || recipe.servings < 1 || recipe.servings > 8) {
    return 'Le nombre de personnes doit être compris entre 1 et 8.';
  }
  if (
    recipe.ingredients.length === 0 ||
    recipe.ingredients.some(
      (ingredient) =>
        ingredient.name.trim().length === 0 ||
        !Number.isFinite(ingredient.quantity) ||
        ingredient.quantity <= 0 ||
        ingredient.unit.trim().length === 0,
    )
  ) {
    return 'Ajoutez au moins un ingrédient avec une quantité numérique supérieure à zéro.';
  }
  if (recipe.steps.length === 0 || recipe.steps.some((step) => step.trim().length === 0)) {
    return 'Ajoutez au moins une étape de préparation.';
  }
  return null;
}
