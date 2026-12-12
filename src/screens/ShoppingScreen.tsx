import { useMemo } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { getShoppingSummary, useShoppingStore } from '@/store/useShoppingStore';
import type { ShoppingItem } from '@/types/shopping';

const EMPTY_ITEMS: ShoppingItem[] = [];

export function ShoppingScreen() {
  const userId = useAuthStore((state) => state.currentUserId);
  const items = useShoppingStore((state) => userId === null ? EMPTY_ITEMS : state.itemsByUser[userId] ?? EMPTY_ITEMS);
  const toggleItem = useShoppingStore((state) => state.toggleItem);
  const removeChecked = useShoppingStore((state) => state.removeChecked);
  const clear = useShoppingStore((state) => state.clear);
  const summary = useMemo(() => getShoppingSummary(items), [items]);
  const sections = useMemo(() => {
    const grouped: Record<string, ShoppingItem[]> = {};
    for (const item of items) {
      const group = grouped[item.recipeId] ?? [];
      group.push(item);
      grouped[item.recipeId] = group;
    }
    return Object.values(grouped).map((data) => ({ title: data[0]?.recipeTitle ?? '', data }));
  }, [items]);

  const confirmClear = () => Alert.alert('Vider les courses ?', 'Tous les articles seront supprimés.', [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Tout vider', style: 'destructive', onPress: () => { if (userId) clear(userId); } },
  ]);

  return <View style={styles.page}>
    <Text style={styles.title}>Courses</Text>
    <Text style={styles.count}>{summary.purchased} / {summary.total} articles achetés</Text>
    {items.length > 0 ? <View style={styles.actions}>
      <Pressable onPress={() => { if (userId) removeChecked(userId); }}><Text style={styles.action}>Supprimer les cochés</Text></Pressable>
      <Pressable onPress={confirmClear}><Text style={styles.danger}>Tout vider</Text></Pressable>
    </View> : null}
    <SectionList sections={sections} keyExtractor={(item) => item.id}
      contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.list}
      ListEmptyComponent={<Text style={styles.empty}>Votre liste est vide. Ajoutez les ingrédients depuis une recette.</Text>}
      renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
      renderItem={({ item }) => <Pressable onPress={() => { if (userId) toggleItem(userId, item.id); }} style={styles.item}>
        <Text style={[styles.check, item.checked && styles.checked]}>{item.checked ? '✓' : '○'}</Text>
        <Text style={[styles.name, item.checked && styles.strike]}>{item.ingredientName}</Text>
        <Text style={styles.quantity}>{item.quantity} {item.unit}</Text>
      </Pressable>} />
  </View>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#fffaf1', padding: 18 }, title: { color: '#263526', fontSize: 28, fontWeight: '700' }, count: { color: '#667264', marginTop: 5 }, actions: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 }, action: { color: '#42653a', fontWeight: '700' }, danger: { color: '#a63b2d', fontWeight: '700' }, list: { paddingBottom: 20 }, emptyContainer: { flexGrow: 1, justifyContent: 'center' }, empty: { color: '#667264', fontSize: 16, textAlign: 'center', padding: 24 }, section: { color: '#263526', fontSize: 17, fontWeight: '700', marginTop: 16, marginBottom: 8 }, item: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, flexDirection: 'row', marginBottom: 7, padding: 13 }, check: { color: '#55764c', fontSize: 19, marginRight: 10 }, checked: { color: '#55764c' }, name: { color: '#344234', flex: 1, fontSize: 15 }, strike: { textDecorationLine: 'line-through', color: '#829080' }, quantity: { color: '#667264', fontSize: 13 } });
