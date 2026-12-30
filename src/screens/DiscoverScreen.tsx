import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SearchBar } from '@/components/molecules/SearchBar';
import { AppLayout } from '@/components/templates/AppLayout';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Category, Recipe } from '@/types/recipe';
import { useTheme } from '@/theme/ThemeProvider';

const categories: { id: Category; label: string }[] = [
  { id: 'entree', label: 'Entrées' },
  { id: 'plat', label: 'Plats' },
  { id: 'dessert', label: 'Desserts' },
  { id: 'boisson', label: 'Boissons' },
  { id: 'snack', label: 'En-cas' },
];

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

export function DiscoverScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const isFocused = useIsFocused();
  const catalog = useRecipesStore((state) => state.catalog);
  const recipes = useRecipesStore((state) => state.recipes);
  const dailyRecipe = useRecipesStore((state) => state.dailyRecipe);
  const status = useRecipesStore((state) => state.status);
  const error = useRecipesStore((state) => state.error);
  const dailyStatus = useRecipesStore((state) => state.dailyStatus);
  const dailyError = useRecipesStore((state) => state.dailyError);
  const loadAll = useRecipesStore((state) => state.loadAll);
  const loadRandom = useRecipesStore((state) => state.loadRandom);
  const retryRandom = useRecipesStore((state) => state.retryRandom);
  const search = useRecipesStore((state) => state.search);
  const retry = useRecipesStore((state) => state.retry);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [maxDuration, setMaxDuration] = useState('');
  const hasSearched = useRef(false);

  useEffect(() => {
    if (!isFocused) return;
    Promise.all([loadAll(), loadRandom()]).catch((caughtError: unknown) => {
      console.error('Unable to load the discover screen.', caughtError);
    });
  }, [isFocused, loadAll, loadRandom]);

  useEffect(() => {
    if (!isFocused) return;
    if (query.trim().length === 0 && !hasSearched.current) return;
    const timer = setTimeout(() => {
      if (query.trim().length === 0) {
        hasSearched.current = false;
        loadAll();
      } else {
        hasSearched.current = true;
        search(query);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [isFocused, loadAll, query, search]);

  const openRecipe = useCallback((recipe: Recipe) => {
    navigation.navigate('RecipeDetail', { recipeId: recipe.id });
  }, [navigation]);

  const visible = useMemo(() => recipes.filter((recipe) =>
    (difficulty === 'all' || recipe.difficulty === difficulty) &&
    (!maxDuration || recipe.durationMin <= Number(maxDuration)),
  ), [difficulty, maxDuration, recipes]);

  const header = (
    <View>
      <AppText tone="muted" style={styles.kicker}>CUISINER BON ET MALIN</AppText>
      <AppText accessibilityRole="header" style={styles.title}>Découvrir</AppText>
      <SearchBar
        accessibilityLabel="Recherche par recette ou ingrédient"
        onChangeText={setQuery}
        placeholder="Recette ou ingrédient..."
        value={query}
      />
      <View style={[styles.feature, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <AppText style={styles.featureLabel}>Recette du jour</AppText>
          <Pressable
            accessibilityRole="button"
            disabled={dailyStatus === 'loading'}
            onPress={() => { loadRandom(); }}>
            <AppText style={styles.link}>Une autre ↻</AppText>
          </Pressable>
        </View>
        {dailyStatus === 'loading' && !dailyRecipe ? (
          <ActivityIndicator color={colors.primary} />
        ) : dailyError ? (
          <View style={styles.dailyError}>
            <AppText tone="danger">{dailyError}</AppText>
            <Pressable onPress={() => { retryRandom(); }}>
              <AppText style={styles.link}>Réessayer</AppText>
            </Pressable>
          </View>
        ) : dailyRecipe ? (
          <Pressable onPress={() => openRecipe(dailyRecipe)}>
            <AppText style={styles.featureTitle}>{dailyRecipe.title}</AppText>
            <AppText tone="muted">{dailyRecipe.durationMin} min · {dailyRecipe.difficulty}</AppText>
          </Pressable>
        ) : null}
      </View>
      <AppText accessibilityRole="header" style={styles.heading}>Catégories</AppText>
    </View>
  );

  const footer = (
    <View>
      <AppText accessibilityRole="header" style={styles.heading}>Toutes les recettes</AppText>
      <View style={styles.row}>
        {(['all', 'facile', 'moyen', 'difficile'] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: difficulty === value }}
            onPress={() => setDifficulty(value)}
            style={[
              styles.chip,
              { backgroundColor: colors.surface, borderColor: colors.border },
              difficulty === value && { borderColor: colors.primary },
            ]}>
            <AppText>{value === 'all' ? 'Tout' : value}</AppText>
          </Pressable>
        ))}
        <TextInput
          accessibilityLabel="Durée maximum en minutes"
          keyboardType="number-pad"
          onChangeText={setMaxDuration}
          placeholder="Max min"
          placeholderTextColor={colors.muted}
          style={[styles.duration, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
          value={maxDuration}
        />
      </View>
      {status === 'loading' && catalog.length === 0 ? (
        <View style={styles.state}><ActivityIndicator color={colors.primary} /><AppText>Chargement...</AppText></View>
      ) : status === 'error' ? (
        <View style={styles.state}>
          <AppText tone="danger">{error ?? 'Impossible de charger les recettes.'}</AppText>
          <Pressable onPress={() => { retry(); }}><AppText style={styles.link}>Réessayer</AppText></Pressable>
        </View>
      ) : visible.length === 0 ? (
        <AppText tone="muted" style={styles.state}>Aucune recette pour ces critères.</AppText>
      ) : (
        <View style={styles.recipeRows}>
          {visible.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onPress={() => openRecipe(recipe)} />
          ))}
        </View>
      )}
    </View>
  );

  return (
    <AppLayout contentStyle={styles.layout}>
      <FlatList
        data={categories}
        numColumns={2}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={styles.content}
        columnWrapperStyle={styles.columns}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('CategoryRecipes', { category: item.id })}
            style={({ pressed }) => [
              styles.category,
              { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}>
            <AppText>{item.label}</AppText>
          </Pressable>
        )}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layout: { padding: 0 },
  content: { padding: 18, paddingBottom: 36 },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 30, fontWeight: '700', marginBottom: 14, marginTop: 5 },
  feature: { borderRadius: 16, borderWidth: 1, marginTop: 14, padding: 15 },
  featureLabel: { fontWeight: '700', flex: 1 },
  featureTitle: { fontSize: 19, fontWeight: '700', marginTop: 10 },
  row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dailyError: { gap: 8, marginTop: 10 },
  link: { fontWeight: '700', padding: 4 },
  heading: { fontSize: 20, fontWeight: '700', marginVertical: 14 },
  columns: { gap: 8, marginBottom: 8 },
  category: { borderRadius: 12, borderWidth: 1, flex: 1, minHeight: 48, justifyContent: 'center', padding: 13 },
  chip: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  duration: { borderRadius: 10, borderWidth: 1, minWidth: 76, paddingHorizontal: 8, paddingVertical: 8 },
  state: { alignItems: 'center', gap: 8, padding: 24 },
  recipeRows: { gap: 10 },
});
