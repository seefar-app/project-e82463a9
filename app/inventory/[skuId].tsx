import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, Animated, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, StatusColors } from '@/constants/Colors';
import { format } from 'date-fns';

export default function InventoryDetailScreen() {
  const { skuId } = useLocalSearchParams<{ skuId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { inventory, getInventoryById, updateInventoryQuantity, recordStockMovement } = useStore();
  const item = getInventoryById(skuId || '');

  const [adjustQuantity, setAdjustQuantity] = useState('');
  const [isAdjusting, setIsAdjusting] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  if (!item) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="cube-outline" size={64} color={colors.textMuted} />
        <Text style={{ fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 16 }}>
          Item Not Found
        </Text>
        <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 4 }}>
          SKU: {skuId}
        </Text>
        <Button
          title="Go Back"
          variant="outline"
          onPress={() => router.back()}
          style={{ marginTop: 24 }}
        />
      </View>
    );
  }

  const handleAdjustStock = async () => {
    const qty = parseInt(adjustQuantity);
    if (isNaN(qty) || qty < 0) {
      Alert.alert('Invalid Quantity', 'Please enter a valid number');
      return;
    }

    setIsAdjusting(true);
    try {
      await updateInventoryQuantity(item.id, qty);
      await recordStockMovement({
        inventoryId: item.id,
        type: 'adjustment',
        quantity: qty - item.quantity,
        fromBin: item.binLocation,
        toBin: item.binLocation,
        staffId: 'usr-001',
        reason: 'Manual adjustment',
      });
      setAdjustQuantity('');
      Alert.alert('Success', 'Stock quantity updated');
    } finally {
      setIsAdjusting(false);
    }
  };

  const statusStyle = StatusColors[item.status];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Image */}
      <View style={{ height: 280, backgroundColor: colors.backgroundSecondary }}>
        <Image
          source={{ uri: item.image }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.6)']}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 100,
            justifyContent: 'flex-end',
            padding: 20,
          }}
        >
          <Badge type="inventory" value={item.status} />
        </LinearGradient>
      </View>

      <Animated.View style={{ opacity: fadeAnim, padding: 20 }}>
        {/* Product Info */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.primary, marginBottom: 4 }}>
            {item.skuId}
          </Text>
          <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text }}>
            {item.productName}
          </Text>
          <Text style={{ fontSize: 15, color: colors.textSecondary, marginTop: 8, lineHeight: 22 }}>
            {item.description}
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
          <Card variant="elevated" style={{ flex: 1 }}>
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="cube" size={28} color={colors.primary} />
              <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginTop: 8 }}>
                {item.quantity}
              </Text>
              <Text style={{ fontSize: 13, color: colors.textMuted }}>In Stock</Text>
            </View>
          </Card>
          <Card variant="elevated" style={{ flex: 1 }}>
            <View style={{ alignItems: 'center' }}>
              <Ionicons name="alert-circle" size={28} color={colors.warning} />
              <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginTop: 8 }}>
                {item.reorderLevel}
              </Text>
              <Text style={{ fontSize: 13, color: colors.textMuted }}>Reorder At</Text>
            </View>
          </Card>
        </View>

        {/* Details */}
        <Card variant="elevated" padding="none" style={{ marginBottom: 24 }}>
          <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: colors.borderLight }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>Details</Text>
          </View>
          {[
            { icon: 'location-outline', label: 'Bin Location', value: item.binLocation },
            { icon: 'pricetag-outline', label: 'Category', value: item.category },
            { icon: 'cash-outline', label: 'Unit Price', value: `$${item.unitPrice.toFixed(2)}` },
            { icon: 'calculator-outline', label: 'Total Value', value: `$${(item.quantity * item.unitPrice).toFixed(2)}` },
            { icon: 'time-outline', label: 'Last Updated', value: format(new Date(item.lastUpdated), 'MMM d, yyyy HH:mm') },
          ].map((detail, index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 16,
                borderBottomWidth: index < 4 ? 1 : 0,
                borderBottomColor: colors.borderLight,
              }}
            >
              <Ionicons name={detail.icon as any} size={20} color={colors.textMuted} />
              <Text style={{ flex: 1, fontSize: 15, color: colors.textSecondary, marginLeft: 12 }}>
                {detail.label}
              </Text>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>{detail.value}</Text>
            </View>
          ))}
        </Card>

        {/* Stock Adjustment */}
        <Card variant="elevated" style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16 }}>
            Adjust Stock
          </Text>
          <Input
            label="New Quantity"
            placeholder="Enter new stock quantity"
            value={adjustQuantity}
            onChangeText={setAdjustQuantity}
            keyboardType="number-pad"
            icon="cube-outline"
          />
          <Button
            title="Update Stock"
            variant="primary"
            fullWidth
            loading={isAdjusting}
            disabled={!adjustQuantity}
            onPress={handleAdjustStock}
          />
        </Card>

        {/* Low Stock Warning */}
        {item.quantity <= item.reorderLevel && (
          <Card
            variant="elevated"
            style={{ backgroundColor: colors.warningLight, borderWidth: 1, borderColor: colors.warning }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="warning" size={24} color={colors.warning} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.warning }}>
                  Low Stock Alert
                </Text>
                <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
                  Current stock is at or below reorder level. Consider restocking soon.
                </Text>
              </View>
            </View>
          </Card>
        )}
      </Animated.View>
    </ScrollView>
  );
}