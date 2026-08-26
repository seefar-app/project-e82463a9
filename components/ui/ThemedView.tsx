import { View, type ViewProps } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

export type ThemedViewProps = ViewProps & {
  variant?: 'default' | 'secondary' | 'card';
};

export function ThemedView({ style, variant = 'default', ...otherProps }: ThemedViewProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const backgroundColor = {
    default: colors.background,
    secondary: colors.backgroundSecondary,
    card: colors.card,
  }[variant];

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}