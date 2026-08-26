import { Text, type TextProps, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

export type ThemedTextProps = TextProps & {
  variant?: 'default' | 'secondary' | 'muted' | 'title' | 'heading';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
};

export function ThemedText({
  style,
  variant = 'default',
  weight = 'regular',
  ...otherProps
}: ThemedTextProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const color = {
    default: colors.text,
    secondary: colors.textSecondary,
    muted: colors.textMuted,
    title: colors.text,
    heading: colors.text,
  }[variant];

  const fontWeight = {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  }[weight];

  const fontSize = {
    default: 16,
    secondary: 14,
    muted: 12,
    title: 20,
    heading: 28,
  }[variant];

  return (
    <Text
      style={[{ color, fontWeight, fontSize }, style]}
      {...otherProps}
    />
  );
}