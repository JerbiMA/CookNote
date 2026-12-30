import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, FlatList, Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';
import { CameraCaptureModal } from '@/components/organisms/CameraCaptureModal';
import { RatingStars } from '@/components/molecules/RatingStars';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/theme/ThemeProvider';
import { useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import type { JournalStackParamList } from '@/navigation/types';
import { RecipeNotFoundError, recipeRepository } from '@/repositories/recipeRepository';
import { parseRecipeQr } from '@/utils/recipeQr';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore, selectAverageRating } from '@/store/useJournalStore';
import { usePersonalRecipesStore } from '@/store/usePersonalRecipesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { JournalEntry } from '@/types/journal';
import type { Recipe } from '@/types/recipe';

type JournalListProps = NativeStackScreenProps<JournalStackParamList, 'JournalList'>;
type JournalFormProps = NativeStackScreenProps<JournalStackParamList, 'JournalEntryForm'>;
type JournalScannerProps = NativeStackScreenProps<JournalStackParamList, 'JournalScanner'>;
type JournalDetailProps = NativeStackScreenProps<JournalStackParamList, 'JournalEntryDetail'>;
const EMPTY_JOURNAL_ENTRIES: JournalEntry[] = [];
const EMPTY_RECIPES: Recipe[] = [];

export function JournalListScreen({ navigation }: JournalListProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const userId = useAuthStore((state) => state.currentUserId);
  const entries = useJournalStore((state) => userId ? state.entriesByUser[userId] ?? EMPTY_JOURNAL_ENTRIES : EMPTY_JOURNAL_ENTRIES);
  const averageRating = useJournalStore((state) => userId ? selectAverageRating(state, userId) : 0);

  return (
    <AppLayout contentStyle={styles.layout}>
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>VOS SOUVENIRS CULINAIRES</Text>
      <Text style={styles.title}>Mon carnet</Text>
      <Text style={styles.subtitle}>{entries.length} plat{entries.length === 1 ? '' : 's'} cuisine{entries.length === 1 ? '' : 's'} · note moyenne {averageRating ? `${averageRating.toFixed(1)}/5` : '—'}</Text>
      <Pressable style={styles.primaryButton} onPress={() => navigation.navigate('JournalEntryForm')}>
        <Text style={styles.primaryButtonText}>+ Ajouter un plat réalisé</Text>
      </Pressable>
      {entries.length === 0
        ? <Text style={styles.empty}>Vos plats réalisés, photos et commentaires apparaîtront ici.</Text>
        : entries.map((entry) => (
          <Pressable key={entry.id} style={styles.entryCard} onPress={() => navigation.navigate('JournalEntryDetail', { entryId: entry.id })}>
            {entry.photoUri ? <Image source={{ uri: entry.photoUri }} style={styles.thumbnail} /> : <View style={[styles.thumbnail, styles.photoFallback]}><Text style={styles.fallbackIcon}>🍲</Text></View>}
            <View style={styles.entryText}>
              <Text style={styles.recipeTitle}>{entry.recipeTitle}</Text>
              <Text style={styles.muted}>{formatDate(entry.date)}</Text>
              <Text style={styles.stars}>{'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}</Text>
              {entry.comment ? <Text numberOfLines={2} style={styles.comment}>{entry.comment}</Text> : null}
            </View>
          </Pressable>
        ))}
    </ScrollView>
    </AppLayout>
  );
}

export function JournalEntryFormScreen({ navigation, route }: JournalFormProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const userId = useAuthStore((state) => state.currentUserId);
  const catalog = useRecipesStore((state) => state.catalog);
  const recipeLoadStatus = useRecipesStore((state) => state.status);
  const recipeLoadError = useRecipesStore((state) => state.error);
  const loadAll = useRecipesStore((state) => state.loadAll);
  const retryCatalog = useRecipesStore((state) => state.retry);
  const personalRecipes = usePersonalRecipesStore((state) => userId ? state.recipesByUser[userId] ?? EMPTY_RECIPES : EMPTY_RECIPES);
  const addEntry = useJournalStore((state) => state.add);
  const recipes = useMemo(() => [...catalog, ...personalRecipes], [catalog, personalRecipes]);
  const [selectedRecipeId, setSelectedRecipeId] = useState(route.params?.recipeId ?? '');
  const [recipePickerOpen, setRecipePickerOpen] = useState(false);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const selectedRecipe = recipes.find((recipe) => recipe.id === selectedRecipeId);

  useEffect(() => {
    if (catalog.length === 0 && recipeLoadStatus === 'idle') loadAll();
  }, [catalog.length, loadAll, recipeLoadStatus]);

  useEffect(() => {
    if (route.params?.recipeId) setSelectedRecipeId(route.params.recipeId);
  }, [route.params?.recipeId]);

  const chooseGalleryPhoto = async () => {
    setPhotoBusy(true);
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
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
      const destination = `${RNFS.DocumentDirectoryPath}/journal-${Date.now()}.${extension}`;
      await RNFS.copyFile(source.startsWith('file://') ? source.slice(7) : source, destination);
      setPhotoUri(`file://${destination}`);
    } catch {
      Alert.alert('Photo non enregistree', 'Impossible de copier la photo dans les documents de l application.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const save = () => {
    if (!userId || !selectedRecipe) {
      Alert.alert('Choisissez une recette', 'Selectionnez un plat pour votre entree de carnet.');
      return;
    }
    addEntry(userId, {
      recipeId: selectedRecipe.id,
      recipeTitle: selectedRecipe.title,
      photoUri,
      date: new Date().toISOString(),
      rating,
      comment: comment.trim(),
    });
    navigation.goBack();
  };

  return (
    <AppLayout contentStyle={styles.layout}>
    <ScrollView style={styles.page} contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Recette réalisée</Text>
      <Pressable style={styles.field} onPress={() => setRecipePickerOpen(true)}>
        <Text style={selectedRecipe ? styles.fieldValue : styles.placeholder}>{selectedRecipe?.title ?? 'Choisir une recette'}</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate('JournalScanner')}>
        <Text style={styles.secondaryButtonText}>Scanner le QR code d une recette</Text>
      </Pressable>
      <Text style={styles.label}>Photo du plat</Text>
      <View style={styles.photoActions}>
        <Pressable style={styles.secondaryButton} onPress={() => { chooseGalleryPhoto(); }}><Text style={styles.secondaryButtonText}>Galerie</Text></Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => setCameraOpen(true)}><Text style={styles.secondaryButtonText}>Appareil photo</Text></Pressable>
      </View>
      {photoBusy ? <ActivityIndicator color="#55764c" /> : null}
      {photoUri ? <Image source={{ uri: photoUri }} style={styles.preview} /> : null}
      <CameraCaptureModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCaptured={(uri) => { setPhotoUri(uri); setCameraOpen(false); }}
        filePrefix="journal"
      />
      <Text style={styles.label}>Votre note</Text>
      <RatingStars value={rating} onChange={setRating} />
      <Text style={styles.label}>Commentaire</Text>
      <TextInput value={comment} onChangeText={setComment} placeholder="Ce que vous avez aimé, changé ou appris..." multiline textAlignVertical="top" style={styles.commentField} />
      <Pressable style={styles.primaryButton} onPress={save}><Text style={styles.primaryButtonText}>Enregistrer dans mon carnet</Text></Pressable>

      <Modal visible={recipePickerOpen} animationType="slide" onRequestClose={() => setRecipePickerOpen(false)}>
        <View style={styles.pickerPage}>
          <Text style={styles.title}>Choisir une recette</Text>
          {recipes.length === 0 && recipeLoadStatus === 'loading' ? (
            <ActivityIndicator color={colors.primary} />
          ) : recipes.length === 0 && recipeLoadStatus === 'error' ? (
            <View style={styles.loadError}>
              <AppText tone="danger">{recipeLoadError ?? 'Impossible de charger les recettes.'}</AppText>
              <Pressable onPress={() => { retryCatalog(); }}>
                <AppText style={styles.action}>Réessayer</AppText>
              </Pressable>
            </View>
          ) : recipes.length === 0 ? (
            <AppText tone="muted" style={styles.empty}>Aucune recette disponible.</AppText>
          ) : (
            <FlatList data={recipes} keyExtractor={(recipe) => recipe.id} renderItem={({ item }) => (
              <Pressable style={styles.recipeOption} onPress={() => { setSelectedRecipeId(item.id); setRecipePickerOpen(false); }}>
                <Text style={styles.recipeTitle}>{item.title}</Text>
                <Text style={styles.muted}>{item.category} · {item.durationMin} min</Text>
              </Pressable>
            )} />
          )}
          <Pressable style={styles.secondaryButton} onPress={() => setRecipePickerOpen(false)}><Text style={styles.secondaryButtonText}>Annuler</Text></Pressable>
        </View>
      </Modal>
    </ScrollView>
    </AppLayout>
  );
}

export function JournalScannerScreen({ navigation }: JournalScannerProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const userId = useAuthStore((state) => state.currentUserId);
  const personalRecipes = usePersonalRecipesStore((state) => userId ? state.recipesByUser[userId] ?? EMPTY_RECIPES : EMPTY_RECIPES);
  const [appIsActive, setAppIsActive] = useState(AppState.currentState === 'active');
  const scanInProgress = useRef(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppIsActive(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (hasPermission || !canRequestPermission) return;
    requestPermission().then((granted) => {
      if (!granted) Alert.alert('Acces camera refuse', 'Autorisez l appareil photo pour scanner un QR code.');
    }).catch(() => Alert.alert('Camera indisponible', 'Impossible de demander l autorisation camera.'));
  }, [canRequestPermission, hasPermission, requestPermission]);

  const openSettings = () => {
    Linking.openSettings().catch(() => Alert.alert('Parametres indisponibles'));
  };

  const handleScan = async (value: string | undefined) => {
    if (!value || scanInProgress.current) return;
    scanInProgress.current = true;
    const recipeId = parseRecipeQr(value);
    if (!recipeId) {
      scanInProgress.current = false;
      Alert.alert('QR code invalide', 'Le QR code doit contenir une adresse cooknote://recipe/{id}.');
      return;
    }

    try {
      const personalRecipe = personalRecipes.find((recipe) => recipe.id === recipeId);
      const recipe = personalRecipe ?? await recipeRepository.getById(recipeId);
      navigation.popTo('JournalEntryForm', { recipeId: recipe.id });
    } catch (error: unknown) {
      scanInProgress.current = false;
      if (error instanceof RecipeNotFoundError) {
        Alert.alert('Recette inconnue', `Aucune recette ne correspond a l identifiant ${recipeId}.`);
      } else {
        Alert.alert('Scan impossible', error instanceof Error ? error.message : 'Impossible de verifier cette recette.');
      }
    }
  };

  if (!hasPermission) {
    return (
      <View style={styles.permissionPage}>
        <Text style={styles.title}>Autorisation camera requise</Text>
        <Text style={styles.subtitle}>CookNote utilise la camera uniquement pour lire le QR code d une recette.</Text>
        {canRequestPermission
          ? <Pressable style={styles.primaryButton} onPress={() => { requestPermission().catch(() => Alert.alert('Camera indisponible')); }}><Text style={styles.primaryButtonText}>Autoriser la camera</Text></Pressable>
          : <Pressable style={styles.primaryButton} onPress={openSettings}><Text style={styles.primaryButtonText}>Ouvrir les parametres</Text></Pressable>}
      </View>
    );
  }

  if (!device) {
    return <View style={styles.permissionPage}><Text style={styles.title}>Camera indisponible</Text><Text style={styles.subtitle}>Aucune camera arriere n a ete detectee sur cet appareil.</Text></View>;
  }

  return (
    <View style={styles.scannerPage}>
      <CodeScanner
        style={StyleSheet.absoluteFill}
        isActive={isFocused && appIsActive}
        barcodeFormats={['qr-code']}
        onBarcodeScanned={(barcodes) => { handleScan(barcodes[0]?.rawValue); }}
        onError={(error) => Alert.alert('Camera indisponible', error.message)}
      />
      <View pointerEvents="none" style={styles.scannerOverlay}>
        <View style={styles.scanFrame} />
        <Text style={styles.scannerHint}>Placez le QR code au centre du cadre</Text>
      </View>
    </View>
  );
}

export function JournalEntryDetailScreen({ navigation, route }: JournalDetailProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const userId = useAuthStore((state) => state.currentUserId);
  const entry = useJournalStore((state) => userId ? (state.entriesByUser[userId] ?? []).find((item) => item.id === route.params.entryId) : undefined);
  const removeEntry = useJournalStore((state) => state.remove);

  if (!entry) {
    return <View style={styles.page}><Text style={styles.title}>Entree introuvable</Text><Pressable onPress={() => navigation.goBack()}><Text style={styles.action}>Retour au carnet</Text></Pressable></View>;
  }

  const confirmDelete = () => Alert.alert('Supprimer cette entree ?', entry.recipeTitle, [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Supprimer', style: 'destructive', onPress: () => { if (userId) removeEntry(userId, entry.id); navigation.goBack(); } },
  ]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {entry.photoUri ? <Image source={{ uri: entry.photoUri }} style={styles.detailPhoto} /> : null}
      <Text style={styles.title}>{entry.recipeTitle}</Text>
      <Text style={styles.subtitle}>{formatDate(entry.date)}</Text>
      <RatingStars value={entry.rating} />
      {entry.comment ? <Text style={styles.detailComment}>{entry.comment}</Text> : <Text style={styles.muted}>Aucun commentaire.</Text>}
      <Pressable style={styles.deleteButton} onPress={confirmDelete}><Text style={styles.deleteButtonText}>Supprimer cette entree</Text></Pressable>
    </ScrollView>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(date);
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
  layout: { padding: 0 },
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  formContent: { padding: 20, paddingBottom: 48, gap: 10 },
  kicker: { color: colors.primary, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: 5 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 6 },
  primaryButton: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: 14, marginVertical: 16, padding: 15 },
  primaryButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  empty: { color: colors.muted, lineHeight: 22, paddingVertical: 20, textAlign: 'center' },
  loadError: { alignItems: 'center', gap: 8, padding: 18 },
  entryCard: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 15, borderWidth: 1, flexDirection: 'row', gap: 12, marginBottom: 10, padding: 10 },
  thumbnail: { borderRadius: 10, height: 88, width: 88 },
  photoFallback: { alignItems: 'center', backgroundColor: colors.border, justifyContent: 'center' },
  fallbackIcon: { fontSize: 30 },
  entryText: { flex: 1, gap: 3 },
  recipeTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13, marginTop: 4 },
  stars: { color: '#bd8127', fontSize: 17, letterSpacing: 1 },
  comment: { color: colors.text, fontSize: 13, marginTop: 3 },
  label: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 8 },
  field: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 12, borderWidth: 1, justifyContent: 'center', minHeight: 50, padding: 13 },
  fieldValue: { color: colors.text, fontSize: 15 },
  placeholder: { color: colors.muted, fontSize: 15 },
  photoActions: { flexDirection: 'row', gap: 10 },
  secondaryButton: { alignItems: 'center', backgroundColor: colors.border, borderRadius: 12, flex: 1, padding: 13 },
  secondaryButtonText: { color: colors.primary, fontWeight: '700' },
  preview: { alignSelf: 'center', borderRadius: 14, height: 220, width: '100%' },
  commentField: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 12, borderWidth: 1, color: colors.text, height: 120, padding: 13 },
  pickerPage: { backgroundColor: colors.background, flex: 1, gap: 10, padding: 20, paddingTop: 48 },
  recipeOption: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 12, borderWidth: 1, marginTop: 8, padding: 14 },
  detailPhoto: { borderRadius: 18, height: 300, marginBottom: 16, width: '100%' },
  detailComment: { color: colors.text, fontSize: 16, lineHeight: 24, marginVertical: 14 },
  deleteButton: { alignItems: 'center', borderColor: colors.danger, borderRadius: 12, borderWidth: 1, marginTop: 24, padding: 13 },
  deleteButtonText: { color: colors.danger, fontWeight: '700' },
  permissionPage: { alignItems: 'center', backgroundColor: colors.background, flex: 1, justifyContent: 'center', padding: 24 },
  scannerPage: { backgroundColor: '#171b17', flex: 1 },
  scannerOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  scanFrame: { borderColor: '#fff', borderRadius: 20, borderWidth: 2, height: 260, width: 260 },
  scannerHint: { backgroundColor: '#171b17cc', borderRadius: 10, color: '#fff', marginTop: 24, overflow: 'hidden', padding: 10 },
  action: { color: colors.primary, fontWeight: '700', marginTop: 16 },
  });
}
