import { Image } from 'react-native';
import type { ImageStyle, StyleProp } from 'react-native';
import type { Recipe } from '@/types/recipe';

type RecipeImageProps = {
  recipe: Pick<Recipe, 'image'>;
  style: StyleProp<ImageStyle>;
};

export function RecipeImage({ recipe, style }: RecipeImageProps) {
  const source =
    recipe.image?.startsWith('file://') === true
      ? { uri: recipe.image }
      : require('../../../assets/images/recipe-placeholder.png');

  return <Image source={source} resizeMode="cover" style={style} />;
}
