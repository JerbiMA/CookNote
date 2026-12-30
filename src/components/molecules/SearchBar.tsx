import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeProvider';

type SearchBarProps = Pick<TextInputProps, 'value' | 'onChangeText' | 'placeholder'> & {
  accessibilityLabel?: string;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher...',
  accessibilityLabel = 'Recherche',
}: SearchBarProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <AppText style={styles.icon} accessibilityElementsHidden>⌕</AppText>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        autoCorrect={false}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        style={[styles.input, { color: colors.text }]}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', borderRadius: 12, borderWidth: 1, flexDirection: 'row', minHeight: 48, paddingHorizontal: 12 },
  icon: { fontSize: 20, marginRight: 8 },
  input: { flex: 1, paddingVertical: 10 },
});
