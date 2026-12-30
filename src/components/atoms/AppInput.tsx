import { StyleSheet, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeProvider';

type AppInputProps = TextInputProps & {
  label: string;
  error?: string;
};

export function AppInput({ label, error, style, ...props }: AppInputProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>{label}</AppText>
      <TextInput
        {...props}
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border, color: colors.text },
          style,
        ]}
      />
      {error ? <AppText tone="danger" style={styles.error}>{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 5 },
  label: { fontSize: 14, fontWeight: '600' },
  input: { borderRadius: 10, borderWidth: 1, minHeight: 46, paddingHorizontal: 12, paddingVertical: 9 },
  error: { fontSize: 12 },
});
