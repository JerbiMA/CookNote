export function parseRecipeQr(value: string): string | null {
  const match = /^cooknote:\/\/recipe\/([^/?#]+)\/?$/i.exec(value.trim());
  if (!match?.[1]) return null;

  try {
    const recipeId = decodeURIComponent(match[1]);
    return /^[a-z0-9][a-z0-9_-]*$/i.test(recipeId) ? recipeId : null;
  } catch {
    return null;
  }
}
