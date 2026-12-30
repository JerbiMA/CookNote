import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { RecipeList } from '@/components/organisms/RecipeList';
import type { DiscoverStackParamList } from '@/navigation/types';
import type { Category } from '@/types/recipe';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeProvider';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

const categoryLabels: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  boisson: 'Boissons',
  snack: 'En-cas',
};

export function CategoryRecipesScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const recipes = useRecipesStore((state) => state.recipes);
  const status = useRecipesStore((state) => state.status);
  const error = useRecipesStore((state) => state.error);
  const loadByCategory = useRecipesStore((state) => state.loadByCategory);
  const retry = useRecipesStore((state) => state.retry);
  const category = route.params.category;

  useEffect(() => {
    loadByCategory(category);
  }, [category, loadByCategory]);

  return (
    <AppLayout title={categoryLabels[category]}>
      {status === 'loading' ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <AppText>Chargement...</AppText>
        </View>
      ) : status === 'error' ? (
        <View style={styles.state}>
          <AppText tone="danger">{error ?? 'Impossible de charger cette catégorie.'}</AppText>
          <Pressable onPress={() => { retry(); }}>
            <AppText style={styles.retry}>Réessayer</AppText>
          </Pressable>
        </View>
      ) : (
        <RecipeList
          recipes={recipes}
          emptyMessage="Aucune recette dans cette catégorie."
          onSelect={(recipe) => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  state: { alignItems: 'center', flex: 1, gap: 12, justifyContent: 'center' },
  retry: { fontWeight: '700', padding: 8 },
});
