import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { format, formatDistanceToNow } from 'date-fns';
import type { ReceivingStatus } from '@/types';

const statusColors: Record<ReceivingStatus, { bg: string; text: string; dot: string }> = {
  draft: { bg: '#f1f5f9', text: '#475569', dot: '#94a3b8' },
  pending: { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  in_progress: { bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  partial: { bg: '#e0e7ff', text: '#3730a3', dot: '#6366f1' },
  completed: { bg: '#d1fae5', text: '#065f46', dot: '#10b981' },
  discrepancy: { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
};

export default function ReceivingScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { receivingOrders, isLoading, fetchReceivingOrders } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchReceivingOrders();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchReceivingOrders();
    setRefreshing(false);
  };

  const activeOrders = receivingOrders.filter((o) => o.status !== 'completed');
  const completedOrders = receivingOrders.filter((o) => o.status === 'completed');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Animated.View style={{ opacity: fadeAnim }}>
        {/* Summary Stats */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
          <Card variant="elevated" style={{ flex: 1 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text }}>
                {activeOrders.length}
              </Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>Active POs</Text>
            </View>
          </Card>
          <Card variant="elevated" style={{ flex: 1 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 32, fontWeight: '800', color: colors.success }}>
                {completedOrders.length}
              </Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>Completed</Text>
            </View>
          </Card>
        </View>

        {/* Active Orders */}
        {activeOrders.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Ionicons name="arrow-down-circle" size={20} color={colors.primary} />
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 8 }}>
                Active Receiving
              </Text>
            </View>
            {activeOrders.map((order) => {
              const style = statusColors[order.status];
              const progress = order.itemCount > 0 ? (order.receivedCount / order.itemCount) * 100 : 0;

              return (
                <Card key={order.id} variant="elevated" style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
                        {order.poNumber}
                      </Text>
                      <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>
                        {order.supplier}
                      </Text>
                    </View>
                    <View
                      style={{
                        backgroundColor: style.bg,
                        paddingVertical: 4,
                        paddingHorizontal: 10,
                        borderRadius: 20,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <View
                        style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: style.dot }}
                      />
                      <Text style={{ fontSize: 12, fontWeight: '600', color: style.text, textTransform: 'capitalize' }}>
                        {order.status.replace('_', ' ')}
                      </Text>
                    </View>
                  </View>

                  {/* Progress Bar */}
                  <View style={{ marginBottom: 12 }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginBottom: 6,
                      }}
                    >
                      <Text style={{ fontSize: 13, color: colors.textSecondary }}>Progress</Text>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>
                        {order.receivedCount} / {order.itemCount} items
                      </Text>
                    </View>
                    <View
                      style={{
                        height: 8,
                        backgroundColor: colors.backgroundTertiary,
                        borderRadius: 4,
                        overflow: 'hidden',
                      }}
                    >
                      <View
                        style={{
                          height: '100%',
                          width: `${progress}%`,
                          backgroundColor: colors.primary,
                          borderRadius: 4,
                        }}
                      />
                    </View>
                  </View>

                  {order.discrepancies.length > 0 && (
                    <View
                      style={{
                        backgroundColor: colors.warningLight,
                        padding: 10,
                        borderRadius: 8,
                        marginBottom: 12,
                      }}
                    >
                      <Text style={{ fontSize: 12, color: colors.warning, fontWeight: '500' }}>
                        ⚠️ {order.discrepancies[0]}
                      </Text>
                    </View>
                  )}

                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                      <Text style={{ fontSize: 12, color: colors.textMuted }}>
                        Expected {format(new Date(order.expectedDate), 'MMM d, HH:mm')}
                      </Text>
                    </View>
                    <Button title="Continue" variant="primary" size="sm" />
                  </View>
                </Card>
              );
            })}
          </View>
        )}

        {/* Completed Orders */}
        {completedOrders.length > 0 && (
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 8 }}>
                Completed
              </Text>
            </View>
            {completedOrders.map((order) => (
              <Card key={order.id} variant="outlined" style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
                      {order.poNumber}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textMuted }}>{order.supplier}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.success }}>
                      {order.receivedCount} items
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>
                      {formatDistanceToNow(new Date(order.timestamp), { addSuffix: true })}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Empty State */}
        {receivingOrders.length === 0 && !isLoading && (
          <Card variant="outlined" padding="lg">
            <View style={{ alignItems: 'center', paddingVertical: 32 }}>
              <Ionicons name="arrow-down-circle-outline" size={64} color={colors.textMuted} />
              <Text style={{ fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 16 }}>
                No Receiving Orders
              </Text>
              <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 4, textAlign: 'center' }}>
                Incoming purchase orders will appear here
              </Text>
            </View>
          </Card>
        )}
      </Animated.View>
    </ScrollView>
  );
}