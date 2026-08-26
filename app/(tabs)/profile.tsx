import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, Animated, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { user, logout } = useAuthStore();
  const { warehouses, currentWarehouseId, setCurrentWarehouse, fetchWarehouses } = useStore();

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchWarehouses();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const currentWarehouse = warehouses.find((w) => w.id === currentWarehouseId);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const menuSections = [
    {
      title: 'Warehouse',
      items: [
        {
          icon: 'business-outline',
          label: 'Current Warehouse',
          value: currentWarehouse?.name || 'Select warehouse',
          onPress: () => {
            // Show warehouse picker
          },
        },
        {
          icon: 'swap-horizontal-outline',
          label: 'Switch Warehouse',
          showChevron: true,
          onPress: () => {
            Alert.alert(
              'Switch Warehouse',
              'Select a warehouse',
              warehouses.map((wh) => ({
                text: wh.name,
                onPress: () => setCurrentWarehouse(wh.id),
              }))
            );
          },
        },
      ],
    },
    {
      title: 'Operations',
      items: [
        {
          icon: 'arrow-down-outline',
          label: 'Receiving',
          showChevron: true,
          onPress: () => router.push('/operations/receiving'),
        },
        {
          icon: 'arrow-up-outline',
          label: 'Shipping',
          showChevron: true,
          onPress: () => router.push('/operations/shipping'),
        },
      ],
    },
    {
      title: 'Settings',
      items: [
        { icon: 'notifications-outline', label: 'Notifications', showChevron: true },
        { icon: 'moon-outline', label: 'Appearance', value: colorScheme === 'dark' ? 'Dark' : 'Light' },
        { icon: 'language-outline', label: 'Language', value: 'English' },
        { icon: 'help-circle-outline', label: 'Help & Support', showChevron: true },
        { icon: 'information-circle-outline', label: 'About', showChevron: true },
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={['#2563eb', '#3b82f6', '#60a5fa']}
        style={{ paddingTop: insets.top, paddingBottom: 40 }}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            paddingHorizontal: 20,
            paddingTop: 16,
            alignItems: 'center',
          }}
        >
          <Avatar source={user?.avatar} name={user?.name} size="xl" showStatus status="online" />
          <Text style={{ fontSize: 24, fontWeight: '700', color: '#fff', marginTop: 16 }}>
            {user?.name || 'User'}
          </Text>
          <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
            {user?.email || 'user@example.com'}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 12,
              backgroundColor: 'rgba(255,255,255,0.2)',
              paddingVertical: 6,
              paddingHorizontal: 16,
              borderRadius: 20,
            }}
          >
            <Ionicons name="shield-checkmark" size={16} color="#fff" />
            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: '#fff',
                marginLeft: 6,
                textTransform: 'capitalize',
              }}
            >
              {user?.role || 'Staff'}
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1, marginTop: -20 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {menuSections.map((section, sectionIndex) => (
            <View key={sectionIndex} style={{ marginBottom: 24 }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: colors.textMuted,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  marginBottom: 12,
                  marginLeft: 4,
                }}
              >
                {section.title}
              </Text>
              <Card variant="elevated" padding="none">
                {section.items.map((item, itemIndex) => (
                  <Pressable
                    key={itemIndex}
                    onPress={item.onPress}
                    style={({ pressed }) => ({
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 16,
                      backgroundColor: pressed ? colors.backgroundSecondary : 'transparent',
                      borderBottomWidth: itemIndex < section.items.length - 1 ? 1 : 0,
                      borderBottomColor: colors.borderLight,
                    })}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        backgroundColor: colors.primary + '15',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name={item.icon as any} size={20} color={colors.primary} />
                    </View>
                    <Text style={{ flex: 1, fontSize: 16, color: colors.text, marginLeft: 14 }}>
                      {item.label}
                    </Text>
                    {item.value && (
                      <Text style={{ fontSize: 14, color: colors.textMuted, marginRight: 8 }}>
                        {item.value}
                      </Text>
                    )}
                    {item.showChevron && (
                      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                    )}
                  </Pressable>
                ))}
              </Card>
            </View>
          ))}

          {/* Sign Out Button */}
          <Button
            title="Sign Out"
            variant="destructive"
            size="lg"
            fullWidth
            icon="log-out-outline"
            onPress={handleLogout}
          />

          <Text
            style={{
              textAlign: 'center',
              fontSize: 12,
              color: colors.textMuted,
              marginTop: 20,
            }}
          >
            WarehouseOS v1.0.0
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}