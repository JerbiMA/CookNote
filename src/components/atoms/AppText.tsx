import { Text } from 'react-native';
import type { TextProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

type AppTextProps = TextProps & {
  tone?: 'primary' | 'muted' | 'danger';
};

export function AppText({ style, tone = 'primary', ...props }: AppTextProps) {
  const { colors } = useTheme();
  const color =
    tone === 'muted' ? colors.muted : tone === 'danger' ? colors.danger : colors.text;

  return <Text {...props} style={[{ color }, style]} />;
}
