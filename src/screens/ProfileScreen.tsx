import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore, selectAverageRating } from '@/store/useJournalStore';
import { usePersonalRecipesStore } from '@/store/usePersonalRecipesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeProvider';
import type { JournalEntry } from '@/types/journal';
import type { Recipe } from '@/types/recipe';

const EMPTY_IDS: string[] = [];
const EMPTY_RECIPES: Recipe[] = [];
const EMPTY_ENTRIES: JournalEntry[] = [];

export function ProfileScreen() {
  const userId = useAuthStore((state) => state.currentUserId);
  const userName = useAuthStore((state) => userId ? state.accounts[userId]?.name ?? '' : '');
  const userEmail = useAuthStore((state) => userId ? state.accounts[userId]?.email ?? '' : '');
  const signOut = useAuthStore((state) => state.signOut);
  const { colors, mode, toggleTheme } = useTheme();
  const favoriteIds = useFavoritesStore((state) => userId ? state.idsByUser[userId] ?? EMPTY_IDS : EMPTY_IDS);
  const personalRecipes = usePersonalRecipesStore((state) => userId ? state.recipesByUser[userId] ?? EMPTY_RECIPES : EMPTY_RECIPES);
  const entries = useJournalStore((state) => userId ? state.entriesByUser[userId] ?? EMPTY_ENTRIES : EMPTY_ENTRIES);
  const averageRating = useJournalStore((state) => userId ? selectAverageRating(state, userId) : 0);
  const simulateErrors = useRecipesStore((state) => state.simulateErrors);
  const setSimulateErrors = useRecipesStore((state) => state.setSimulateErrors);

  const styles = makeStyles(colors);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>VOTRE ESPACE</Text>
      <Text style={styles.title}>{userName || 'Mon profil'}</Text>
      <Text style={styles.muted}>{userEmail}</Text>

      <Text style={styles.heading}>Mon activité</Text>
      <View style={styles.stats}>
        <Stat label="Favoris" value={favoriteIds.length} styles={styles} />
        <Stat label="Recettes créées" value={personalRecipes.length} styles={styles} />
        <Stat label="Plats réalisés" value={entries.length} styles={styles} />
        <Stat label="Note moyenne" value={averageRating ? `${averageRating.toFixed(1)}/5` : '—'} styles={styles} />
      </View>

      <Text style={styles.heading}>Préférences</Text>
      <View style={styles.preference}>
        <View style={styles.preferenceText}>
          <Text style={styles.preferenceTitle}>Thème sombre</Text>
          <Text style={styles.muted}>Thème actuel : {mode === 'dark' ? 'sombre' : 'clair'}</Text>
        </View>
        <Switch value={mode === 'dark'} onValueChange={toggleTheme} trackColor={{ false: colors.border, true: colors.primary }} />
      </View>
      <View style={styles.preference}>
        <View style={styles.preferenceText}>
          <Text style={styles.preferenceTitle}>Simuler des erreurs</Text>
          <Text style={styles.muted}>Une requête de recettes sur trois échouera.</Text>
        </View>
        <Switch value={simulateErrors} onValueChange={setSimulateErrors} trackColor={{ false: colors.border, true: colors.primary }} />
      </View>

      <Pressable style={styles.signOut} onPress={signOut}>
        <Text style={styles.signOutText}>Se déconnecter</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ label, value, styles }: { label: string; value: string | number; styles: ReturnType<typeof makeStyles> }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    page: { backgroundColor: colors.background, flex: 1, padding: 22 },
    content: { paddingBottom: 28 },
    eyebrow: { color: colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginTop: 12 },
    title: { color: colors.text, fontSize: 30, fontWeight: '700', marginTop: 8 },
    muted: { color: colors.muted, fontSize: 14, marginTop: 5 },
    heading: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 12, marginTop: 28 },
    stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    stat: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, flexBasis: '47%', flexGrow: 1, padding: 15 },
    statValue: { color: colors.text, fontSize: 22, fontWeight: '700' },
    statLabel: { color: colors.muted, fontSize: 12, marginTop: 4 },
    preference: { alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 14, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9, padding: 14 },
    preferenceText: { flex: 1, paddingRight: 12 },
    preferenceTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
    signOut: { alignItems: 'center', borderColor: colors.danger, borderRadius: 14, borderWidth: 1, marginTop: 24, padding: 14 },
    signOutText: { color: colors.danger, fontSize: 16, fontWeight: '700' },
  });
}
