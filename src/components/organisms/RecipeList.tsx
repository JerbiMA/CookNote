import { FlatList, StyleSheet, View } from 'react-native';
import type { ListRenderItemInfo } from 'react-native';
import type { Recipe } from '@/types/recipe';
import { AppText } from '@/components/atoms/AppText';
import { RecipeCard } from '@/components/molecules/RecipeCard';

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export function RecipeList({
  recipes,
  onSelect,
  emptyMessage = 'Aucune recette à afficher.',
}: {
  recipes: Recipe[];
  onSelect: (recipe: Recipe) => void;
  emptyMessage?: string;
}) {
  const renderItem = ({ item }: ListRenderItemInfo<Recipe>) => (
    <RecipeCard recipe={item} onPress={() => onSelect(item)} />
  );

  return (
    <FlatList
      contentContainerStyle={recipes.length === 0 ? styles.empty : styles.list}
      data={recipes}
      keyExtractor={(recipe) => recipe.id}
      ListEmptyComponent={<AppText tone="muted">{emptyMessage}</AppText>}
      numColumns={2}
      columnWrapperStyle={styles.columns}
      renderItem={renderItem}
      ItemSeparatorComponent={ItemSeparator}
    />
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', flexGrow: 1, justifyContent: 'center', padding: 24 },
  list: { paddingBottom: 20 },
  columns: { gap: 10 },
  separator: { height: 10 },
});
