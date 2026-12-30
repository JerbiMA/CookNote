import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';

type RatingStarsProps = {
  value: 1 | 2 | 3 | 4 | 5;
  onChange?: (value: 1 | 2 | 3 | 4 | 5) => void;
};

export function RatingStars({ value, onChange }: RatingStarsProps) {
  return (
    <View style={styles.row} accessibilityRole={onChange ? 'radiogroup' : undefined}>
      {([1, 2, 3, 4, 5] as const).map((star) => (
        <Pressable
          key={star}
          accessibilityRole={onChange ? 'radio' : undefined}
          accessibilityState={onChange ? { checked: value === star } : undefined}
          accessibilityLabel={`${star} sur 5`}
          disabled={!onChange}
          onPress={() => onChange?.(star)}>
          <AppText style={[styles.star, star <= value && styles.selected]}>★</AppText>
        </Pressable>
      ))}
      <AppText style={styles.value}>{value}/5</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  star: { color: '#b8b8b0', fontSize: 30 },
  selected: { color: '#bd8127' },
  value: { fontSize: 14, marginLeft: 4 },
});
