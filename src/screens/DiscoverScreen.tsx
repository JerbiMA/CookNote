import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Category, Recipe } from '@/types/recipe';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from '@/navigation/types';

const categories: { id: Category; label: string }[] = [
  { id: 'entree', label: 'Entrées' }, { id: 'plat', label: 'Plats' },
  { id: 'dessert', label: 'Desserts' }, { id: 'boisson', label: 'Boissons' },
  { id: 'snack', label: 'En-cas' },
];

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

export function DiscoverScreen({ navigation }: Props) {
  const catalog = useRecipesStore((s) => s.catalog);
  const recipes = useRecipesStore((s) => s.recipes);
  const dailyRecipe = useRecipesStore((s) => s.dailyRecipe);
  const status = useRecipesStore((s) => s.status);
  const error = useRecipesStore((s) => s.error);
  const loadAll = useRecipesStore((s) => s.loadAll);
  const loadRandom = useRecipesStore((s) => s.loadRandom);
  const search = useRecipesStore((s) => s.search);
  const retry = useRecipesStore((s) => s.retry);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [difficulty, setDifficulty] = useState('all');
  const [maxDuration, setMaxDuration] = useState('');

  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => {
    const timer = setTimeout(() => { search(query); }, 400);
    return () => clearTimeout(timer);
  }, [query, search]);

  const visible = useMemo(() => recipes.filter((recipe) =>
    (category === null || recipe.category === category) &&
    (difficulty === 'all' || recipe.difficulty === difficulty) &&
    (!maxDuration || recipe.durationMin <= Number(maxDuration)),
  ), [category, difficulty, maxDuration, recipes]);

  const header = (
    <View>
      <Text style={styles.kicker}>CUISINER BON ET MALIN</Text>
      <Text style={styles.title}>Découvrir</Text>
      <TextInput accessibilityLabel="Recherche" placeholder="Recette ou ingrédient..." value={query} onChangeText={setQuery} style={styles.input} />
      {dailyRecipe ? <View style={styles.feature}>
        <View style={styles.row}><Text style={styles.featureLabel}>Recette du jour</Text><Pressable onPress={async () => { await loadRandom(); }}><Text style={styles.link}>Une autre ↻</Text></Pressable></View>
        <Text style={styles.featureTitle}>{dailyRecipe.title}</Text>
        <Text style={styles.muted}>{dailyRecipe.durationMin} min · {dailyRecipe.difficulty}</Text>
      </View> : null}
      <Text style={styles.heading}>Catégories</Text>
    </View>
  );

  const footer = <View>
    <Text style={styles.heading}>Toutes les recettes</Text>
    <View style={styles.row}>
      {(['all', 'facile', 'moyen', 'difficile'] as const).map((value) => <Pressable key={value} onPress={() => setDifficulty(value)} style={[styles.chip, difficulty === value && styles.selected]}><Text>{value === 'all' ? 'Tout' : value}</Text></Pressable>)}
      <TextInput accessibilityLabel="Durée maximum en minutes" keyboardType="number-pad" placeholder="Max min" value={maxDuration} onChangeText={setMaxDuration} style={styles.duration} />
    </View>
    {status === 'loading' && catalog.length === 0 ? <View style={styles.state}><ActivityIndicator color="#55764c" /><Text>Chargement...</Text></View>
      : status === 'error' ? <View style={styles.state}><Text style={styles.error}>{error}</Text><Pressable onPress={async () => { await retry(); }}><Text style={styles.link}>Réessayer</Text></Pressable></View>
      : visible.length === 0 ? <Text style={styles.state}>Aucune recette pour ces critères.</Text>
      : visible.map((recipe) => <RecipeRow key={recipe.id} recipe={recipe} onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })} />)}
  </View>;

  return <SafeAreaView style={styles.safe}>
    <FlatList data={categories} numColumns={2} keyExtractor={(item) => item.id}
      ListHeaderComponent={header} ListFooterComponent={footer} contentContainerStyle={styles.content}
      columnWrapperStyle={styles.columns} keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => <Pressable onPress={() => setCategory(category === item.id ? null : item.id)} style={[styles.category, category === item.id && styles.selected]}><Text>{item.label}</Text></Pressable>} />
  </SafeAreaView>;
}

function RecipeRow({ recipe, onPress }: { recipe: Recipe; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.recipe}><Text style={styles.recipeTitle}>{recipe.title}</Text><Text style={styles.muted}>{recipe.durationMin} min · {recipe.difficulty} · {recipe.category}</Text></Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fffaf1' }, content: { padding: 20, paddingBottom: 40 },
  kicker: { color: '#6c815e', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#263526', fontSize: 30, fontWeight: '700', marginTop: 5 },
  input: { backgroundColor: '#fff', borderColor: '#dfe4d8', borderRadius: 14, borderWidth: 1, marginVertical: 16, padding: 13 },
  feature: { backgroundColor: '#e9efdf', borderRadius: 18, padding: 16 }, row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featureLabel: { color: '#42653a', fontWeight: '700', flex: 1 }, featureTitle: { color: '#263526', fontSize: 20, fontWeight: '700', marginTop: 10 },
  link: { color: '#42653a', fontWeight: '700' }, muted: { color: '#667264', fontSize: 13, marginTop: 4 }, heading: { color: '#263526', fontSize: 20, fontWeight: '700', marginVertical: 14 },
  columns: { gap: 8, marginBottom: 8 }, category: { backgroundColor: '#fff', borderColor: '#ece8dc', borderRadius: 12, borderWidth: 1, flex: 1, padding: 13 },
  selected: { backgroundColor: '#e9efdf', borderColor: '#55764c' }, chip: { backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 10, paddingVertical: 8 }, duration: { backgroundColor: '#fff', borderRadius: 10, minWidth: 75, paddingHorizontal: 8 },
  state: { alignItems: 'center', gap: 8, padding: 24 }, error: { color: '#a63b2d' }, recipe: { backgroundColor: '#fff', borderColor: '#ece8dc', borderRadius: 12, borderWidth: 1, marginTop: 8, padding: 13 },
  recipeTitle: { color: '#263526', fontSize: 15, fontWeight: '700' },
});
