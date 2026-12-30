import { Pressable, StyleSheet, View } from 'react-native';
import type { Recipe } from '@/types/recipe';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { RecipeImage } from '@/components/atoms/RecipeImage';
import { useTheme } from '@/theme/ThemeProvider';

export function RecipeCard({
  recipe,
  onPress,
}: {
  recipe: Recipe;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
      ]}>
      <RecipeImage recipe={recipe} style={styles.image} />
      <View style={styles.body}>
        <AppText numberOfLines={2} style={styles.title}>{recipe.title}</AppText>
        <View style={styles.meta}>
          <Badge label={`${recipe.durationMin} min`} />
          <Badge label={recipe.difficulty} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, flex: 1, overflow: 'hidden' },
  image: { height: 110, width: '100%' },
  body: { gap: 9, padding: 11 },
  title: { fontSize: 15, fontWeight: '700', minHeight: 38 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
