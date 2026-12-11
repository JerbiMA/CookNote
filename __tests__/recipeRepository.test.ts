import {
  RecipeNotFoundError,
  recipeRepository,
  setSimulateRecipeErrors,
  SimulatedRecipeRequestError,
} from '../src/repositories/recipeRepository';

async function advanceRequest<T>(request: Promise<T>): Promise<T> {
  const observed = request.then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await jest.advanceTimersByTimeAsync(800);
  const result = await observed;
  if (!result.ok) {
    throw result.error;
  }
  return result.value;
}

describe('recipeRepository', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    setSimulateRecipeErrors(false);
  });

  afterEach(() => {
    setSimulateRecipeErrors(false);
    jest.useRealTimers();
  });

  it('validates and returns the bundled catalogue across five categories', async () => {
    const recipes = await advanceRequest(recipeRepository.getAll());

    expect(recipes).toHaveLength(40);
    expect(new Set(recipes.map((recipe) => recipe.category)).size).toBe(5);
  });

  it('searches titles without requiring accent marks', async () => {
    const recipes = await advanceRequest(recipeRepository.search('pates'));

    expect(recipes.map((recipe) => recipe.id)).toContain('r-005');
  });

  it('returns a recipe by id and filters recipes by category', async () => {
    const recipe = await advanceRequest(recipeRepository.getById('r-005'));
    const desserts = await advanceRequest(recipeRepository.getByCategory('dessert'));

    expect(recipe.title).toBe('Pâtes au thon et citron');
    expect(desserts).toHaveLength(8);
    expect(desserts.every((item) => item.category === 'dessert')).toBe(true);
  });

  it('returns one recipe from the catalogue at random', async () => {
    const recipe = await advanceRequest(recipeRepository.getRandom());

    expect(recipe.id).toMatch(/^r-\d{3}$/);
  });

  it('throws a typed error when an id is missing', async () => {
    const request = advanceRequest(recipeRepository.getById('missing-id'));

    await expect(request).rejects.toMatchObject<Partial<RecipeNotFoundError>>({
      name: 'RecipeNotFoundError',
      recipeId: 'missing-id',
    });
  });

  it('fails every third request when error simulation is enabled', async () => {
    setSimulateRecipeErrors(true);

    await expect(advanceRequest(recipeRepository.getAll())).resolves.toHaveLength(40);
    await expect(advanceRequest(recipeRepository.getAll())).resolves.toHaveLength(40);
    await expect(advanceRequest(recipeRepository.getAll())).rejects.toBeInstanceOf(
      SimulatedRecipeRequestError,
    );
  });
});
