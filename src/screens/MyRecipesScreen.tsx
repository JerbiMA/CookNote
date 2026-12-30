import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AppTabsParamList, MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { usePersonalRecipesStore } from '@/store/usePersonalRecipesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Recipe } from '@/types/recipe';
import { useTheme } from '@/theme/ThemeProvider';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesList'>;
type Segment = 'favorites' | 'created';
const EMPTY_RECIPE_IDS: string[] = [];
const EMPTY_RECIPES: Recipe[] = [];

export function MyRecipesScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [segment, setSegment] = useState<Segment>('favorites');
  const userId = useAuthStore((state) => state.currentUserId);
  const favoriteIds = useFavoritesStore((state) =>
    userId ? state.idsByUser[userId] ?? EMPTY_RECIPE_IDS : EMPTY_RECIPE_IDS,
  );
  const catalog = useRecipesStore((state) => state.catalog);
  const personalRecipes = usePersonalRecipesStore((state) =>
    userId ? state.recipesByUser[userId] ?? EMPTY_RECIPES : EMPTY_RECIPES,
  );
  const favorites = useMemo(
    () => [...catalog, ...personalRecipes].filter((recipe) => favoriteIds.includes(recipe.id)),
    [catalog, favoriteIds, personalRecipes],
  );
  const tabNavigation =
    navigation.getParent<BottomTabNavigationProp<AppTabsParamList>>();

  const confirmDelete = (recipe: Recipe) => Alert.alert(
    'Supprimer cette recette ?',
    recipe.title,
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => { if (userId) usePersonalRecipesStore.getState().remove(userId, recipe.id); },
      },
    ],
  );

  return (
    <AppLayout title="Mes recettes" contentStyle={styles.layout}>
      <View style={styles.segments}>
        {(['favorites', 'created'] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: segment === value }}
            onPress={() => setSegment(value)}
            style={[
              styles.segment,
              segment === value && styles.segmentSelected,
            ]}>
            <AppText>{value === 'favorites' ? 'Favoris' : 'Créées par moi'}</AppText>
          </Pressable>
        ))}
      </View>

      {segment === 'favorites' ? (
        favorites.length > 0 ? favorites.map((recipe) => (
          <Pressable
            key={recipe.id}
            accessibilityRole="button"
            onPress={() => {
              if (recipe.createdByUserId === userId) {
                navigation.navigate('MyRecipeDetail', { recipeId: recipe.id });
              } else {
                tabNavigation?.navigate('Discover', {
                  screen: 'RecipeDetail',
                  params: { recipeId: recipe.id },
                });
              }
            }}
            style={styles.card}>
            <AppText style={styles.recipeTitle}>{recipe.title}</AppText>
            <AppText tone="muted">{recipe.durationMin} min · {recipe.difficulty} · {recipe.category}</AppText>
          </Pressable>
        )) : (
          <AppText tone="muted" style={styles.empty}>Vos recettes favorites apparaîtront ici.</AppText>
        )
      ) : (
        <View style={styles.flex}>
          <AppButton
            title="+ Créer une recette"
            onPress={() => navigation.navigate('MyRecipeForm')}
            style={styles.create}
          />
          {personalRecipes.map((recipe) => (
            <Pressable
              key={recipe.id}
              accessibilityRole="button"
              onPress={() => navigation.navigate('MyRecipeDetail', { recipeId: recipe.id })}
              onLongPress={() => confirmDelete(recipe)}
              style={styles.card}>
              <AppText style={styles.recipeTitle}>{recipe.title}</AppText>
              <AppText tone="muted">{recipe.durationMin} min · {recipe.difficulty} · {recipe.category}</AppText>
              <AppText tone="muted" style={styles.hint}>Appuyer pour voir · maintenir pour supprimer</AppText>
            </Pressable>
          ))}
          {personalRecipes.length === 0 ? (
            <AppText tone="muted" style={styles.empty}>Vous n'avez pas encore créé de recette.</AppText>
          ) : null}
        </View>
      )}
    </AppLayout>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
  layout: { padding: 18 },
  flex: { flex: 1 },
  segments: { backgroundColor: colors.border, borderRadius: 14, flexDirection: 'row', marginBottom: 16, padding: 4 },
  segment: { alignItems: 'center', borderRadius: 11, flex: 1, padding: 11 },
  segmentSelected: { backgroundColor: colors.surface },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, gap: 5, marginBottom: 9, padding: 15 },
  recipeTitle: { fontSize: 16, fontWeight: '700' },
  hint: { fontSize: 12, marginTop: 4 },
  create: { marginBottom: 12 },
  empty: { flex: 1, padding: 24, textAlign: 'center', textAlignVertical: 'center' },
  });
}
