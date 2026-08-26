import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

interface AvatarProps {
  source?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  status?: 'online' | 'offline' | 'busy';
}

export function Avatar({
  source,
  name = '',
  size = 'md',
  showStatus = false,
  status = 'offline',
}: AvatarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const sizes = { sm: 32, md: 44, lg: 56, xl: 80 };
  const fontSizes = { sm: 12, md: 16, lg: 20, xl: 28 };
  const statusSizes = { sm: 8, md: 12, lg: 14, xl: 18 };

  const dimension = sizes[size];
  const fontSize = fontSizes[size];
  const statusSize = statusSizes[size];

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const statusColors = {
    online: colors.success,
    offline: colors.textMuted,
    busy: colors.error,
  };

  return (
    <View style={{ width: dimension, height: dimension, position: 'relative' }}>
      {source ? (
        <Image
          source={{ uri: source }}
          style={{
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            backgroundColor: colors.backgroundTertiary,
          }}
          contentFit="cover"
        />
      ) : (
        <View
          style={{
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize, fontWeight: '600', color: '#ffffff' }}>
            {initials || '?'}
          </Text>
        </View>
      )}
      {showStatus && (
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: statusSize,
            height: statusSize,
            borderRadius: statusSize / 2,
            backgroundColor: statusColors[status],
            borderWidth: 2,
            borderColor: colors.card,
          }}
        />
      )}
    </View>
  );
}