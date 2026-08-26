import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { StatsCard } from '@/components/shared/StatsCard';
import { InventoryCard } from '@/components/shared/InventoryCard';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { user } = useAuthStore();
  const {
    inventory,
    alerts,
    isLoading,
    fetchInventory,
    fetchAlerts,
    fetchWarehouses,
    fetchTasks,
    acknowledgeAlert,
    getDashboardStats,
    searchInventory,
  } = useStore();

  const [refreshing, setRefreshing] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadData = async () => {
    await Promise.all([fetchWarehouses(), fetchInventory(), fetchAlerts(), fetchTasks()]);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const stats = getDashboardStats();
  const activeAlerts = alerts.filter((a) => !a.acknowledged);
  const lowStockItems = inventory.filter((i) => i.status === 'low_stock' || i.status === 'out_of_stock');
  const displayInventory = searchQuery ? searchInventory(searchQuery) : inventory.slice(0, 5);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={['#2563eb', '#3b82f6', '#60a5fa']}
        style={{ paddingTop: insets.top, paddingBottom: 80 }}
      >
        <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>{getGreeting()}</Text>
              <Text style={{ fontSize: 24, fontWeight: '700', color: '#fff', marginTop: 2 }}>
                {user?.name || 'User'}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <View
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    borderRadius: 20,
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#fff', fontWeight: '500', textTransform: 'capitalize' }}>
                    {user?.role || 'Staff'}
                  </Text>
                </View>
              </View>
            </View>
            <Pressable onPress={() => router.push('/(tabs)/profile')}>
              <Avatar source={user?.avatar} name={user?.name} size="lg" showStatus status="online" />
            </Pressable>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1, marginTop: -60 }}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Animated.View style={{ opacity: fadeAnim, paddingHorizontal: 20 }}>
          {/* Search Bar */}
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 16,
              height: 52,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 5,
              marginBottom: 20,
            }}
          >
            <Ionicons name="search" size={20} color={colors.textMuted} />
            <TextInput
              placeholder="Search inventory, SKU, or bin..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={{
                flex: 1,
                marginLeft: 12,
                fontSize: 16,
                color: colors.text,
              }}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
              </Pressable>
            )}
          </View>

          {/* Stats Grid */}
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            <StatsCard
              title="Total Items"
              value={stats.totalItems}
              icon="cube-outline"
              color={colors.primary}
              delay={0}
            />
            <StatsCard
              title="Low Stock"
              value={stats.lowStockItems}
              icon="warning-outline"
              color={colors.warning}
              delay={100}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
            <StatsCard
              title="Pending Tasks"
              value={stats.pendingTasks}
              icon="checkbox-outline"
              color={colors.accent}
              delay={200}
            />
            <StatsCard
              title="Utilization"
              value={`${stats.utilizationPercent}%`}
              icon="analytics-outline"
              color={colors.success}
              delay={300}
            />
          </View>

          {/* Active Alerts */}
          {activeAlerts.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Ionicons name="notifications" size={20} color={colors.error} />
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 8 }}>
                  Active Alerts
                </Text>
                <View
                  style={{
                    backgroundColor: colors.error,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 10,
                    marginLeft: 8,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#fff' }}>{activeAlerts.length}</Text>
                </View>
              </View>
              {activeAlerts.slice(0, 3).map((alert) => (
                <AlertBanner
                  key={alert.id}
                  alert={alert}
                  onDismiss={() => acknowledgeAlert(alert.id)}
                  onPress={() => {
                    if (alert.inventoryId) {
                      const item = inventory.find((i) => i.id === alert.inventoryId);
                      if (item) router.push(`/inventory/${item.skuId}`);
                    }
                  }}
                />
              ))}
            </View>
          )}

          {/* Quick Actions */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 12 }}>
              Quick Actions
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {[
                { icon: 'arrow-down-outline', label: 'Receiving', route: '/operations/receiving', color: colors.success },
                { icon: 'arrow-up-outline', label: 'Shipping', route: '/operations/shipping', color: colors.primary },
                { icon: 'swap-horizontal-outline', label: 'Transfer', route: '/(tabs)/scan', color: colors.accent },
              ].map((action, index) => (
                <Pressable
                  key={index}
                  onPress={() => router.push(action.route as any)}
                  style={{
                    flex: 1,
                    backgroundColor: colors.card,
                    borderRadius: 16,
                    padding: 16,
                    alignItems: 'center',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 4,
                    elevation: 2,
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      backgroundColor: action.color + '15',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <Ionicons name={action.icon as any} size={24} color={action.color} />
                  </View>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{action.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Inventory List */}
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
                {searchQuery ? 'Search Results' : 'Recent Inventory'}
              </Text>
              {!searchQuery && (
                <Pressable onPress={() => router.push('/(tabs)/scan')}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primary }}>View All</Text>
                </Pressable>
              )}
            </View>

            {isLoading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : displayInventory.length === 0 ? (
              <Card variant="outlined" padding="lg">
                <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                  <Ionicons name="cube-outline" size={48} color={colors.textMuted} />
                  <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, marginTop: 12 }}>
                    {searchQuery ? 'No items found' : 'No inventory items'}
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 4, textAlign: 'center' }}>
                    {searchQuery
                      ? `No items match "${searchQuery}"`
                      : 'Start by scanning items into inventory'}
                  </Text>
                </View>
              </Card>
            ) : (
              displayInventory.map((item) => (
                <InventoryCard
                  key={item.id}
                  item={item}
                  onPress={() => router.push(`/inventory/${item.skuId}`)}
                />
              ))
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}