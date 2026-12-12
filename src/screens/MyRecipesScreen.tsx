import { useMemo, useState } from 'react';
import { Alert, Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import * as RNFS from '@dr.pogodin/react-native-fs';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { AppTabsParamList } from '@/navigation/types';
import { usePersonalRecipesStore } from '@/store/usePersonalRecipesStore';
import type { Category, Difficulty, Ingredient } from '@/types/recipe';
import type { Recipe } from '@/types/recipe';

type Props = BottomTabScreenProps<AppTabsParamList, 'MyRecipes'>;
type Segment = 'favorites' | 'created';
const EMPTY_RECIPE_IDS: string[] = [];
const EMPTY_RECIPES: Recipe[] = [];

export function MyRecipesScreen({ navigation }: Props) {
  const [segment, setSegment] = useState<Segment>('favorites');
  const userId = useAuthStore((state) => state.currentUserId);
  const favoriteIds = useFavoritesStore((state) => userId ? state.idsByUser[userId] ?? EMPTY_RECIPE_IDS : EMPTY_RECIPE_IDS);
  const catalog = useRecipesStore((state) => state.catalog);
  const personalRecipes = usePersonalRecipesStore((state) => userId ? state.recipesByUser[userId] ?? EMPTY_RECIPES : EMPTY_RECIPES);
  const saveRecipe = usePersonalRecipesStore((state) => state.save);
  const removeRecipe = usePersonalRecipesStore((state) => state.remove);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('plat');
  const [difficulty, setDifficulty] = useState<Difficulty>('facile');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [duration, setDuration] = useState('20');
  const [servings, setServings] = useState('2');
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', quantity: 1, unit: 'g' }]);
  const [steps, setSteps] = useState<string[]>(['']);
  const [imageUri, setImageUri] = useState<string | null>(null);

  const pickPhoto = async (useCamera: boolean) => {
    try {
      const result = useCamera
        ? await launchCamera({ mediaType: 'photo' })
        : await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
      if (result.didCancel) return;
      if (result.errorCode) {
        const buttons = result.errorCode === 'permission'
          ? [
            { text: 'Annuler', style: 'cancel' as const },
            { text: 'Ouvrir les parametres', onPress: () => { Linking.openSettings().catch(() => Alert.alert('Parametres indisponibles')); } },
          ]
          : undefined;
        Alert.alert('Photo indisponible', result.errorMessage ?? 'Impossible de choisir cette photo.', buttons);
        return;
      }
      const asset = result.assets?.[0];
      const source = asset?.uri;
      if (!source) return;
      const extension = asset.fileName?.match(/\.([a-zA-Z0-9]+)$/)?.[1]
        ?? asset.type?.split('/')[1]
        ?? 'jpg';
      const destination = `${RNFS.DocumentDirectoryPath}/recipe-${Date.now()}.${extension}`;
      await RNFS.copyFile(source.startsWith('file://') ? source.slice(7) : source, destination);
      setImageUri(`file://${destination}`);
    } catch {
      Alert.alert('Photo non enregistree', 'Impossible de copier la photo dans les documents de l application.');
    }
  };  const favorites = useMemo(
    () => catalog.filter((recipe) => favoriteIds.includes(recipe.id)),
    [catalog, favoriteIds],
  );

  return <View style={styles.page}>
    <Text style={styles.title}>Mes recettes</Text>
    <View style={styles.segments}>
      <Pressable onPress={() => setSegment('favorites')} style={[styles.segment, segment === 'favorites' && styles.selected]}><Text>Favoris</Text></Pressable>
      <Pressable onPress={() => setSegment('created')} style={[styles.segment, segment === 'created' && styles.selected]}><Text>Créées par moi</Text></Pressable>
    </View>
    {segment === 'favorites' ? favorites.length ? favorites.map((recipe) => (
      <Pressable key={recipe.id} style={styles.card} onPress={() => navigation.navigate('Discover', { screen: 'RecipeDetail', params: { recipeId: recipe.id } })}>
        <Text style={styles.recipeTitle}>{recipe.title}</Text>
        <Text style={styles.meta}>{recipe.durationMin} min · {recipe.difficulty} · {recipe.category}</Text>
      </Pressable>
    )) : <Text style={styles.empty}>Vos recettes favorites apparaîtront ici.</Text>
      : <View>
        <Pressable style={styles.card} onPress={() => setEditorOpen(true)}><Text style={styles.recipeTitle}>＋ Créer une recette</Text></Pressable>
        {personalRecipes.map((recipe) => <Pressable key={recipe.id} style={styles.card} onPress={() => { setEditingId(recipe.id); setTitle(recipe.title); setCategory(recipe.category); setDifficulty(recipe.difficulty); setDuration(String(recipe.durationMin)); setServings(String(recipe.servings)); setIngredients(recipe.ingredients); setSteps(recipe.steps); setImageUri(recipe.image); setEditorOpen(true); }} onLongPress={() => Alert.alert('Supprimer cette recette ?', recipe.title, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { if (userId) removeRecipe(userId, recipe.id); } }])}><Text style={styles.recipeTitle}>{recipe.title}</Text><Text style={styles.meta}>{recipe.durationMin} min · Appuyer pour modifier, maintenir pour supprimer</Text></Pressable>)}
        {personalRecipes.length === 0 ? <Text style={styles.empty}>Vous n'avez pas encore créé de recette.</Text> : null}
        <Modal visible={editorOpen} animationType="slide" onRequestClose={() => setEditorOpen(false)}><ScrollView style={styles.page}>
          <Text style={styles.title}>Nouvelle recette</Text>
          <Text style={styles.recipeTitle}>Catégorie</Text><View style={styles.row}>{(['entree','plat','dessert','boisson','snack'] as const).map((value) => <Pressable key={value} onPress={() => setCategory(value)} style={[styles.smallField, category === value && styles.selected]}><Text>{value}</Text></Pressable>)}</View>
          <Text style={styles.recipeTitle}>Difficulté</Text><View style={styles.row}>{(['facile','moyen','difficile'] as const).map((value) => <Pressable key={value} onPress={() => setDifficulty(value)} style={[styles.smallField, difficulty === value && styles.selected]}><Text>{value}</Text></Pressable>)}</View>
          <TextInput placeholder="Titre" value={title} onChangeText={setTitle} style={styles.field} />
          <View style={styles.row}><Pressable onPress={() => pickPhoto(false)}><Text style={styles.action}>Choisir une photo</Text></Pressable><Pressable onPress={() => pickPhoto(true)}><Text style={styles.action}>Prendre une photo</Text></Pressable></View>
          {imageUri ? <Image source={{ uri: imageUri }} style={styles.photo} /> : null}
          <TextInput placeholder="Durée (minutes)" keyboardType="number-pad" value={duration} onChangeText={setDuration} style={styles.field} />
          <TextInput placeholder="Nombre de personnes" keyboardType="number-pad" value={servings} onChangeText={setServings} style={styles.field} />
          <Text style={styles.recipeTitle}>Ingrédients</Text>
          {ingredients.map((item, index) => <View key={index} style={styles.row}>
            <TextInput placeholder="Ingrédient" value={item.name} onChangeText={(name) => setIngredients((rows) => rows.map((row, i) => i === index ? { ...row, name } : row))} style={[styles.field, styles.flex]} />
            <TextInput placeholder="Qté" keyboardType="decimal-pad" value={String(item.quantity)} onChangeText={(value) => setIngredients((rows) => rows.map((row, i) => i === index ? { ...row, quantity: Number(value) } : row))} style={styles.smallField} />
            <TextInput placeholder="Unité" value={item.unit} onChangeText={(unit) => setIngredients((rows) => rows.map((row, i) => i === index ? { ...row, unit } : row))} style={styles.smallField} />
            <Pressable onPress={() => setIngredients((rows) => rows.filter((_, i) => i !== index))}><Text>−</Text></Pressable>
          </View>)}
          <Pressable onPress={() => setIngredients((rows) => [...rows, { name: '', quantity: 1, unit: 'g' }])}><Text style={styles.action}>+ Ajouter un ingrédient</Text></Pressable>
          <Text style={styles.recipeTitle}>Étapes</Text>
          {steps.map((step, index) => <View key={index} style={styles.row}><TextInput placeholder={`Étape ${index + 1}`} value={step} onChangeText={(value) => setSteps((rows) => rows.map((row, i) => i === index ? value : row))} style={[styles.field, styles.flex]} /><Pressable onPress={() => setSteps((rows) => rows.filter((_, i) => i !== index))}><Text>−</Text></Pressable></View>)}
          <Pressable onPress={() => setSteps((rows) => [...rows, ''])}><Text style={styles.action}>+ Ajouter une étape</Text></Pressable>
          <Pressable style={styles.card} onPress={() => {
            const mins = Number(duration); const portions = Number(servings);
            if (!userId || !title.trim() || mins <= 0 || portions < 1 || portions > 8 || ingredients.length < 1 || ingredients.some((item) => !item.name.trim() || item.quantity <= 0 || !item.unit.trim()) || steps.length < 1 || steps.some((step) => !step.trim())) { Alert.alert('Vérifiez le formulaire', 'Ajoutez un titre, des ingrédients valides et au moins une étape.'); return; }
            saveRecipe(userId, { title: title.trim(), category, difficulty, durationMin: mins, servings: portions, image: imageUri, ingredients, steps }, editingId); setEditorOpen(false); setTitle(''); setEditingId(undefined); setIngredients([{ name: '', quantity: 1, unit: 'g' }]); setSteps(['']); setImageUri(null);
          }}><Text style={styles.recipeTitle}>{editingId ? 'Enregistrer les modifications' : 'Enregistrer'}</Text></Pressable>
        </ScrollView></Modal>
      </View>}
  </View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fffaf1', padding: 20 },
  title: { color: '#263526', fontSize: 28, fontWeight: '700' },
  segments: { backgroundColor: '#ece8dc', borderRadius: 14, flexDirection: 'row', marginVertical: 18, padding: 4 },
  segment: { alignItems: 'center', borderRadius: 11, flex: 1, padding: 11 },
  selected: { backgroundColor: '#fff' },
  card: { backgroundColor: '#fff', borderColor: '#ece8dc', borderRadius: 14, borderWidth: 1, marginBottom: 9, padding: 15 },
  recipeTitle: { color: '#263526', fontSize: 16, fontWeight: '700' },
  meta: { color: '#667264', fontSize: 13, marginTop: 5 },
  empty: { color: '#667264', fontSize: 15, lineHeight: 22, marginTop: 26, textAlign: 'center' },
  field: { backgroundColor: '#fff', borderColor: '#ddd', borderRadius: 10, borderWidth: 1, marginVertical: 6, padding: 10 }, row: { alignItems: 'center', flexDirection: 'row', gap: 5 }, flex: { flex: 1 }, smallField: { backgroundColor: '#fff', borderColor: '#ddd', borderRadius: 8, borderWidth: 1, marginVertical: 6, padding: 8, width: 62 }, action: { color: '#42653a', fontWeight: '700', padding: 10 },
  photo: { borderRadius: 12, height: 180, marginVertical: 8, width: '100%' },
});
