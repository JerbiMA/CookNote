import { useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import * as RNFS from '@dr.pogodin/react-native-fs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { CameraCaptureModal } from '@/components/organisms/CameraCaptureModal';
import { AppLayout } from '@/components/templates/AppLayout';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { usePersonalRecipesStore } from '@/store/usePersonalRecipesStore';
import type { Category, Difficulty, Ingredient } from '@/types/recipe';
import { validateRecipeDraft } from '@/utils/validators';
import { useTheme } from '@/theme/ThemeProvider';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipeForm'>;
type IngredientDraft = { name: string; quantity: string; unit: string };
const CATEGORIES: readonly Category[] = ['entree', 'plat', 'dessert', 'boisson', 'snack'];
const DIFFICULTIES: readonly Difficulty[] = ['facile', 'moyen', 'difficile'];

export function MyRecipeFormScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const userId = useAuthStore((state) => state.currentUserId);
  const recipe = usePersonalRecipesStore((state) =>
    route.params?.recipeId && userId
      ? state.recipesByUser[userId]?.find((item) => item.id === route.params?.recipeId)
      : undefined,
  );
  const saveRecipe = usePersonalRecipesStore((state) => state.save);
  const [title, setTitle] = useState(recipe?.title ?? '');
  const [category, setCategory] = useState<Category>(recipe?.category ?? 'plat');
  const [difficulty, setDifficulty] = useState<Difficulty>(recipe?.difficulty ?? 'facile');
  const [duration, setDuration] = useState(recipe ? String(recipe.durationMin) : '20');
  const [servings, setServings] = useState(recipe ? String(recipe.servings) : '2');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>(
    recipe
      ? recipe.ingredients.map((item) => ({ ...item, quantity: String(item.quantity) }))
      : [{ name: '', quantity: '1', unit: 'g' }],
  );
  const [steps, setSteps] = useState(recipe?.steps ?? ['']);
  const [imageUri, setImageUri] = useState<string | null>(recipe?.image ?? null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const chooseGalleryPhoto = async () => {
    setPhotoBusy(true);
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
      if (result.didCancel) return;
      if (result.errorCode) {
        const buttons = result.errorCode === 'permission'
          ? [
            { text: 'Annuler', style: 'cancel' as const },
            { text: 'Ouvrir les réglages', onPress: () => { Linking.openSettings().catch(() => Alert.alert('Réglages indisponibles')); } },
          ]
          : undefined;
        Alert.alert('Photo indisponible', result.errorMessage ?? 'Impossible de choisir cette photo.', buttons);
        return;
      }

      const asset = result.assets?.[0];
      if (!asset?.uri) return;
      const extension = asset.fileName?.match(/\.([a-zA-Z0-9]+)$/)?.[1]
        ?? asset.type?.split('/')[1]
        ?? 'jpg';
      const destination = `${RNFS.DocumentDirectoryPath}/recipe-${Date.now()}.${extension}`;
      await RNFS.copyFile(asset.uri.startsWith('file://') ? asset.uri.slice(7) : asset.uri, destination);
      setImageUri(`file://${destination}`);
    } catch (error: unknown) {
      Alert.alert(
        'Photo non enregistrée',
        error instanceof Error ? error.message : 'Impossible de copier la photo dans les documents.',
      );
    } finally {
      setPhotoBusy(false);
    }
  };

  const save = () => {
    const parsedIngredients: Ingredient[] = ingredients.map((item) => ({
      name: item.name,
      quantity: Number(item.quantity),
      unit: item.unit,
    }));
    const draft = {
      title,
      category,
      difficulty,
      durationMin: Number(duration),
      servings: Number(servings),
      image: imageUri,
      ingredients: parsedIngredients,
      steps,
    };
    const validationError = validateRecipeDraft(draft);

    if (!userId || validationError !== null) {
      Alert.alert(
        'Vérifiez le formulaire',
        !userId ? 'Reconnectez-vous pour enregistrer une recette.' : validationError,
      );
      return;
    }

    const recipeId = saveRecipe(userId, draft, recipe?.id);
    navigation.replace('MyRecipeDetail', { recipeId });
  };

  return (
    <AppLayout title={recipe ? 'Modifier la recette' : 'Nouvelle recette'} contentStyle={styles.layout}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <AppInput label="Titre" value={title} onChangeText={setTitle} placeholder="Ex. Pâtes aux légumes" />
        <AppText style={styles.label}>Catégorie</AppText>
        <View style={styles.row}>
          {CATEGORIES.map((item) => (
            <Choice key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
          ))}
        </View>
        <AppText style={styles.label}>Difficulté</AppText>
        <View style={styles.row}>
          {DIFFICULTIES.map((item) => (
            <Choice key={item} label={item} selected={difficulty === item} onPress={() => setDifficulty(item)} />
          ))}
        </View>
        <AppInput label="Durée (minutes)" keyboardType="number-pad" value={duration} onChangeText={setDuration} />
        <AppInput label="Nombre de personnes (1 à 8)" keyboardType="number-pad" value={servings} onChangeText={setServings} />

        <AppText style={styles.label}>Photo</AppText>
        <View style={styles.row}>
          <AppButton title="Galerie" onPress={() => { chooseGalleryPhoto(); }} style={styles.flex} />
          <AppButton title="Caméra" onPress={() => setCameraOpen(true)} style={styles.flex} />
        </View>
        {photoBusy ? <AppText tone="muted">Enregistrement de la photo...</AppText> : null}
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.photo} /> : null}

        <AppText style={styles.label}>Ingrédients</AppText>
        {ingredients.map((item, index) => (
          <View key={`ingredient-${index}`} style={styles.row}>
            <TextInput
              accessibilityLabel={`Ingrédient ${index + 1}`}
              onChangeText={(name) => setIngredients((rows) => rows.map((row, i) => i === index ? { ...row, name } : row))}
              placeholder="Nom"
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.flex, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={item.name}
            />
            <TextInput
              accessibilityLabel={`Quantité de l'ingrédient ${index + 1}`}
              keyboardType="decimal-pad"
              onChangeText={(quantity) => setIngredients((rows) => rows.map((row, i) => i === index ? { ...row, quantity } : row))}
              placeholder="Qté"
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.quantity, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={item.quantity}
            />
            <TextInput
              accessibilityLabel={`Unité de l'ingrédient ${index + 1}`}
              onChangeText={(unit) => setIngredients((rows) => rows.map((row, i) => i === index ? { ...row, unit } : row))}
              placeholder="Unité"
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.quantity, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={item.unit}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Supprimer l'ingrédient ${index + 1}`}
              onPress={() => setIngredients((rows) => rows.filter((_, i) => i !== index))}>
              <AppText style={styles.remove}>−</AppText>
            </Pressable>
          </View>
        ))}
        <AppButton
          title="+ Ajouter un ingrédient"
          onPress={() => setIngredients((rows) => [...rows, { name: '', quantity: '1', unit: 'g' }])}
        />

        <AppText style={styles.label}>Étapes</AppText>
        {steps.map((step, index) => (
          <View key={`step-${index}`} style={styles.row}>
            <TextInput
              accessibilityLabel={`Étape ${index + 1}`}
              onChangeText={(value) => setSteps((rows) => rows.map((row, i) => i === index ? value : row))}
              placeholder={`Étape ${index + 1}`}
              placeholderTextColor={colors.muted}
              style={[styles.input, styles.flex, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={step}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Supprimer l'étape ${index + 1}`}
              onPress={() => setSteps((rows) => rows.filter((_, i) => i !== index))}>
              <AppText style={styles.remove}>−</AppText>
            </Pressable>
          </View>
        ))}
        <AppButton title="+ Ajouter une étape" onPress={() => setSteps((rows) => [...rows, ''])} />
        <AppButton title="Enregistrer la recette" onPress={save} style={styles.save} />
      </ScrollView>
      <CameraCaptureModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCaptured={(uri) => { setImageUri(uri); setCameraOpen(false); }}
        filePrefix="recipe"
      />
    </AppLayout>
  );
}

function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.choice,
        { backgroundColor: selected ? colors.primary : colors.surface, borderColor: colors.border },
      ]}>
      <AppText style={selected ? styles.selectedLabel : undefined}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  layout: { padding: 18 },
  form: { gap: 11, paddingBottom: 32 },
  label: { fontSize: 15, fontWeight: '700', marginTop: 5 },
  row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  flex: { flex: 1 },
  choice: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  selectedLabel: { color: '#ffffff', fontWeight: '700' },
  input: { borderRadius: 9, borderWidth: 1, minHeight: 44, paddingHorizontal: 8, paddingVertical: 8 },
  quantity: { width: 70 },
  remove: { fontSize: 24, padding: 4 },
  photo: { alignSelf: 'center', borderRadius: 12, height: 190, width: '100%' },
  save: { marginTop: 8 },
});
