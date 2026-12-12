import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRecipesStore } from '@/store/useRecipesStore';
import { scaleQuantity } from '@/utils/scaleQuantity';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ route }: Props) {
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

  if (!recipe) return <View style={styles.page}><Text>Recette introuvable.</Text></View>;

  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <Text style={styles.title}>{recipe.title}</Text>
    <Text style={styles.meta}>{recipe.category} · {recipe.difficulty} · {recipe.durationMin} min</Text>
    <View style={styles.controls}>
      <Pressable onPress={() => { if (userId) toggleFavorite(userId, recipe.id); }}><Text style={styles.button}>{favorite ? '♥ Favori' : '♡ Ajouter aux favoris'}</Text></Pressable>
      <Pressable onPress={() => { if (userId) addRecipe(userId, recipe.id, recipe.title, recipe.ingredients.map((ingredient) => scaleQuantity(ingredient, recipe.servings, servings))); }}><Text style={styles.button}>Ajouter aux courses</Text></Pressable>
    </View>
    <View style={styles.controls}><Text style={styles.heading}>Personnes</Text>
      <Pressable onPress={() => setServings((value) => Math.max(1, value - 1))}><Text style={styles.button}>−</Text></Pressable>
      <Text>{servings}</Text>
      <Pressable onPress={() => setServings((value) => Math.min(8, value + 1))}><Text style={styles.button}>+</Text></Pressable>
    </View>
    <Text style={styles.heading}>Ingrédients</Text>
    {recipe.ingredients.map((ingredient) => {
      const scaled = scaleQuantity(ingredient, recipe.servings, servings);
      return <Text key={`${ingredient.name}-${ingredient.unit}`} style={styles.item}>• {scaled.quantity} {scaled.unit} {scaled.name}</Text>;
    })}
    <Text style={styles.heading}>Étapes</Text>
    {recipe.steps.map((step, index) => <Text key={`${index}-${step}`} style={styles.item}>{index + 1}. {step}</Text>)}
  </ScrollView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#fffaf1' }, content: { padding: 22 }, title: { color: '#263526', fontSize: 28, fontWeight: '700' }, meta: { color: '#667264', marginVertical: 8 }, heading: { color: '#263526', fontSize: 19, fontWeight: '700', marginTop: 22 }, item: { color: '#344234', fontSize: 16, lineHeight: 25, marginTop: 8 }, controls: { alignItems: 'center', flexDirection: 'row', gap: 18 }, button: { color: '#42653a', fontSize: 26, padding: 8 } });
