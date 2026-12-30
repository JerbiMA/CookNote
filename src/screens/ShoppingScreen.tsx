import { useMemo } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { getShoppingSummary, useShoppingStore } from '@/store/useShoppingStore';
import type { ShoppingItem } from '@/types/shopping';
import { useTheme } from '@/theme/ThemeProvider';

const EMPTY_ITEMS: ShoppingItem[] = [];

export function ShoppingScreen() {
  const { colors } = useTheme();
  const userId = useAuthStore((state) => state.currentUserId);
  const { items, toggleItem, removeChecked, clear } = useShoppingStore(useShallow((state) => ({
    items: userId === null ? EMPTY_ITEMS : state.itemsByUser[userId] ?? EMPTY_ITEMS,
    toggleItem: state.toggleItem,
    removeChecked: state.removeChecked,
    clear: state.clear,
  })));
  const summary = useMemo(() => getShoppingSummary(items), [items]);
  const sections = useMemo(() => {
    const grouped: Record<string, ShoppingItem[]> = {};
    for (const item of items) {
      const group = grouped[item.recipeId] ?? [];
      group.push(item);
      grouped[item.recipeId] = group;
    }
    return Object.entries(grouped).map(([, data]) => ({ title: data[0]?.recipeTitle ?? '', data }));
  }, [items]);

  const confirmClear = () => Alert.alert('Vider les courses ?', 'Tous les articles seront supprimés.', [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Tout vider', style: 'destructive', onPress: () => { if (userId) clear(userId); } },
  ]);

  return <AppLayout title="Courses" contentStyle={styles.layout}>
    <AppText tone="muted" style={styles.count}>{summary.purchased} / {summary.total} articles achetés</AppText>
    {items.length > 0 ? <View style={styles.actions}>
      <Pressable accessibilityRole="button" onPress={() => { if (userId) removeChecked(userId); }}><AppText style={[styles.action, { color: colors.primary }]}>Supprimer les cochés</AppText></Pressable>
      <Pressable accessibilityRole="button" onPress={confirmClear}><AppText style={[styles.danger, { color: colors.danger }]}>Tout vider</AppText></Pressable>
    </View> : null}
    <SectionList sections={sections} keyExtractor={(item) => item.id}
      contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.list}
      ListEmptyComponent={<AppText tone="muted" style={styles.empty}>Votre liste est vide. Ajoutez les ingrédients depuis une recette.</AppText>}
      renderSectionHeader={({ section }) => <AppText style={styles.section}>{section.title}</AppText>}
      renderItem={({ item }) => <Pressable onPress={() => { if (userId) toggleItem(userId, item.id); }} style={styles.item}>
        <AppText style={[styles.check, item.checked && styles.checked]}>{item.checked ? '✓' : '○'}</AppText>
        <AppText style={[styles.name, item.checked && styles.strike]}>{item.ingredientName}</AppText>
        <AppText tone="muted" style={styles.quantity}>{item.quantity} {item.unit}</AppText>
      </Pressable>} />
  </AppLayout>;
}

const styles = StyleSheet.create({
  layout: { padding: 18 },
  count: { marginBottom: 6 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 },
  action: { fontWeight: '700' },
  danger: { fontWeight: '700' },
  list: { paddingBottom: 20 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  empty: { fontSize: 16, padding: 24, textAlign: 'center' },
  section: { fontSize: 17, fontWeight: '700', marginBottom: 8, marginTop: 16 },
  item: { alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 12, flexDirection: 'row', marginBottom: 7, padding: 13 },
  check: { fontSize: 19, marginRight: 10 },
  checked: { color: '#55764c' },
  name: { flex: 1, fontSize: 15 },
  strike: { textDecorationLine: 'line-through' },
  quantity: { fontSize: 13 },
});
