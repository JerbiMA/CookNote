export type Category = 'entree' | 'plat' | 'dessert' | 'boisson' | 'snack';

export type Difficulty = 'facile' | 'moyen' | 'difficile';

export type Ingredient = {
  name: string;
  quantity: number;
  unit: string;
};

export type Recipe = {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string | null;
  ingredients: Ingredient[];
  steps: string[];
  createdByUserId?: string;
};

export type NewRecipe = Omit<Recipe, 'id'>;
