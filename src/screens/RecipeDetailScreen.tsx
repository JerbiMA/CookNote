import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { RecipeImage } from '@/components/atoms/RecipeImage';
import { AppLayout } from '@/components/templates/AppLayout';
import { useRecipesStore } from '@/store/useRecipesStore';
import { scaleQuantity } from '@/utils/scaleQuantity';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeProvider';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ route }: Props) {
  const { colors } = useTheme();
  const userId = useAuthStore((state) => state.currentUserId);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const favorite = useFavoritesStore((state) => userId !== null && (state.idsByUser[userId] ?? []).includes(route.params.recipeId));
  const addRecipe = useShoppingStore((state) => state.addRecipe);
  const recipe = useRecipesStore((state) =>
    state.catalog.find((item) => item.id === route.params.recipeId)
      ?? state.recipes.find((item) => item.id === route.params.recipeId)
      ?? (state.dailyRecipe?.id === route.params.recipeId ? state.dailyRecipe : null),
  );
  const [servings, setServings] = useState(recipe?.servings ?? 2);

  if (!recipe) {
    return (
      <AppLayout>
        <View style={styles.missing}>
          <AppText>Recette introuvable.</AppText>
        </View>
      </AppLayout>
    );
  }

  return <AppLayout contentStyle={styles.layout}>
    <ScrollView style={[styles.page, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
    <RecipeImage recipe={recipe} style={styles.image} />
    <AppText accessibilityRole="header" style={styles.title}>{recipe.title}</AppText>
    <AppText tone="muted" style={styles.meta}>{recipe.category} · {recipe.difficulty} · {recipe.durationMin} min</AppText>
    <View style={styles.controls}>
      <Pressable accessibilityRole="button" onPress={() => { if (userId) toggleFavorite(userId, recipe.id); }}><AppText style={[styles.button, { color: colors.primary }]}>{favorite ? '♥ Favori' : '♡ Ajouter aux favoris'}</AppText></Pressable>
      <Pressable accessibilityRole="button" onPress={() => { if (userId) addRecipe(userId, recipe.id, recipe.title, recipe.ingredients.map((ingredient) => scaleQuantity(ingredient, recipe.servings, servings))); }}><AppText style={[styles.button, { color: colors.primary }]}>Ajouter aux courses</AppText></Pressable>
    </View>
    <View style={styles.controls}><AppText style={styles.heading}>Personnes</AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Réduire le nombre de personnes" onPress={() => setServings((value) => Math.max(1, value - 1))}><AppText style={[styles.button, { color: colors.primary }]}>−</AppText></Pressable>
      <AppText>{servings}</AppText>
      <Pressable accessibilityRole="button" accessibilityLabel="Augmenter le nombre de personnes" onPress={() => setServings((value) => Math.min(8, value + 1))}><AppText style={[styles.button, { color: colors.primary }]}>+</AppText></Pressable>
    </View>
    <AppText style={styles.heading}>Ingrédients</AppText>
    {recipe.ingredients.map((ingredient) => {
      const scaled = scaleQuantity(ingredient, recipe.servings, servings);
      return <AppText key={`${ingredient.name}-${ingredient.unit}`} style={styles.item}>• {scaled.quantity} {scaled.unit} {scaled.name}</AppText>;
    })}
    <AppText style={styles.heading}>Étapes</AppText>
    {recipe.steps.map((step, index) => <AppText key={`${index}-${step}`} style={styles.item}>{index + 1}. {step}</AppText>)}
  </ScrollView>
  </AppLayout>;
}

const styles = StyleSheet.create({
  layout: { padding: 0 },
  page: { flex: 1 },
  content: { padding: 18, paddingBottom: 36 },
  image: { borderRadius: 16, height: 210, marginBottom: 16, width: '100%' },
  title: { fontSize: 28, fontWeight: '700' },
  meta: { marginVertical: 8 },
  heading: { fontSize: 19, fontWeight: '700', marginTop: 22 },
  item: { fontSize: 16, lineHeight: 25, marginTop: 8 },
  controls: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  button: { fontSize: 17, padding: 8 },
  missing: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});
