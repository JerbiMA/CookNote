import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RecipeImage } from '@/components/atoms/RecipeImage';
import { AppLayout } from '@/components/templates/AppLayout';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { usePersonalRecipesStore } from '@/store/usePersonalRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipeDetail'>;

export function MyRecipeDetailScreen({ navigation, route }: Props) {
  const userId = useAuthStore((state) => state.currentUserId);
  const recipe = usePersonalRecipesStore((state) =>
    userId
      ? state.recipesByUser[userId]?.find((item) => item.id === route.params.recipeId)
      : undefined,
  );
  const isFavorite = useFavoritesStore((state) =>
    userId ? (state.idsByUser[userId] ?? []).includes(route.params.recipeId) : false,
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const addRecipe = useShoppingStore((state) => state.addRecipe);
  const removeRecipe = usePersonalRecipesStore((state) => state.remove);

  if (!recipe) {
    return (
      <AppLayout>
        <AppText>Recette introuvable.</AppText>
      </AppLayout>
    );
  }

  const deleteRecipe = () => Alert.alert(
    'Supprimer cette recette ?',
    recipe.title,
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          if (userId) removeRecipe(userId, recipe.id);
          navigation.popToTop();
        },
      },
    ],
  );

  return (
    <AppLayout contentStyle={styles.layout}>
      <ScrollView contentContainerStyle={styles.content}>
        <RecipeImage recipe={recipe} style={styles.image} />
        <AppText accessibilityRole="header" style={styles.title}>{recipe.title}</AppText>
        <AppText tone="muted">{recipe.category} · {recipe.difficulty} · {recipe.durationMin} min · {recipe.servings} personnes</AppText>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => { if (userId) toggleFavorite(userId, recipe.id); }}>
            <AppText style={styles.action}>{isFavorite ? '♥ Favori' : '♡ Ajouter aux favoris'}</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (userId) addRecipe(
                userId,
                recipe.id,
                recipe.title,
                recipe.ingredients,
              );
            }}>
            <AppText style={styles.action}>Ajouter aux courses</AppText>
          </Pressable>
        </View>
        <AppText style={styles.heading}>Ingrédients</AppText>
        {recipe.ingredients.map((item, index) => (
          <AppText key={`${item.name}-${index}`}>• {item.quantity} {item.unit} {item.name}</AppText>
        ))}
        <AppText style={styles.heading}>Étapes</AppText>
        {recipe.steps.map((step, index) => <AppText key={`step-${index}`}>{index + 1}. {step}</AppText>)}
        <AppButton
          title="Modifier la recette"
          onPress={() => navigation.navigate('MyRecipeForm', { recipeId: recipe.id })}
          style={styles.button}
        />
        <AppButton title="Supprimer la recette" onPress={deleteRecipe} style={styles.delete} />
      </ScrollView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layout: { padding: 18 },
  content: { gap: 10, paddingBottom: 32 },
  image: { borderRadius: 14, height: 210, width: '100%' },
  title: { fontSize: 27, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginVertical: 8 },
  action: { fontWeight: '700', paddingVertical: 8 },
  heading: { fontSize: 19, fontWeight: '700', marginTop: 12 },
  button: { marginTop: 16 },
  delete: { backgroundColor: '#a63b2d' },
});
