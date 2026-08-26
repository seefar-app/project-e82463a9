import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import type { Inventory } from '@/types';

interface InventoryCardProps {
  item: Inventory;
  onPress?: () => void;
}

export function InventoryCard({ item, onPress }: InventoryCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: colorScheme === 'dark' ? 0.2 : 0.04,
        shadowRadius: 4,
        elevation: 2,
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <Image
        source={{ uri: item.image }}
        style={{
          width: 64,
          height: 64,
          borderRadius: 12,
          backgroundColor: colors.backgroundTertiary,
        }}
        contentFit="cover"
      />
      <View style={{ flex: 1, marginLeft: 12, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Text
            style={{ fontSize: 16, fontWeight: '600', color: colors.text, flex: 1 }}
            numberOfLines={1}
          >
            {item.productName}
          </Text>
          <Badge type="inventory" value={item.status} />
        </View>
        <Text style={{ fontSize: 13, color: colors.textMuted, marginBottom: 4 }}>
          {item.skuId} • {item.binLocation}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="cube-outline" size={14} color={colors.textSecondary} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
              {item.quantity}
            </Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>units</Text>
          </View>
          <Text style={{ fontSize: 14, color: colors.textSecondary }}>
            ${item.unitPrice.toFixed(2)}
          </Text>
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.textMuted}
        style={{ alignSelf: 'center', marginLeft: 8 }}
      />
    </Pressable>
  );
}