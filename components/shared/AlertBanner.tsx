import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import type { Alert } from '@/types';

interface AlertBannerProps {
  alert: Alert;
  onPress?: () => void;
  onDismiss?: () => void;
}

export function AlertBanner({ alert, onPress, onDismiss }: AlertBannerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const severityStyles = {
    info: {
      bg: colors.infoLight,
      border: colors.info,
      icon: 'information-circle' as const,
      text: colorScheme === 'dark' ? colors.info : '#1e40af',
    },
    warning: {
      bg: colors.warningLight,
      border: colors.warning,
      icon: 'warning' as const,
      text: colorScheme === 'dark' ? colors.warning : '#92400e',
    },
    critical: {
      bg: colors.errorLight,
      border: colors.error,
      icon: 'alert-circle' as const,
      text: colorScheme === 'dark' ? colors.error : '#991b1b',
    },
  };

  const style = severityStyles[alert.severity];

  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: style.bg,
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 4,
        borderLeftColor: style.border,
        marginBottom: 10,
      }}
    >
      <Ionicons name={style.icon} size={22} color={style.border} />
      <Text
        style={{
          flex: 1,
          marginLeft: 12,
          fontSize: 14,
          fontWeight: '500',
          color: style.text,
        }}
        numberOfLines={2}
      >
        {alert.message}
      </Text>
      {onDismiss && (
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          hitSlop={8}
        >
          <Ionicons name="close" size={20} color={style.text} />
        </Pressable>
      )}
    </Pressable>
  );
}