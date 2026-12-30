import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';

export function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.container}>
      <AppText accessibilityRole="header" style={styles.title}>{title}</AppText>
      {subtitle ? <AppText tone="muted">{subtitle}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4, paddingBottom: 14 },
  title: { fontSize: 27, fontWeight: '700' },
});
