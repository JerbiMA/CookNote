import { parseRecipeQr } from '@/utils/recipeQr';

describe('parseRecipeQr', () => {
  it('accepts the CookNote recipe link and decodes the recipe ID', () => {
    expect(parseRecipeQr('cooknote://recipe/r-001')).toBe('r-001');
    expect(parseRecipeQr('  COOKNOTE://recipe/custom%2D42/  ')).toBe('custom-42');
  });

  it('rejects other links, empty IDs, and malformed encoded IDs', () => {
    expect(parseRecipeQr('https://example.com/recipe/r-001')).toBeNull();
    expect(parseRecipeQr('cooknote://recipe/')).toBeNull();
    expect(parseRecipeQr('cooknote://recipe/%E0%A4%A')).toBeNull();
    expect(parseRecipeQr('cooknote://recipe/a%2Fb')).toBeNull();
  });
});
