import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text, ImageBackground } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import '../global.css';

function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isInitializing, initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, []);

  useEffect(() => {
    if (isInitializing) return;

    const inAuthGroup = segments[0] === '(auth)';
    const isRootSplash = segments.length === 0 || (segments.length === 1 && segments[0] === '');

    if (!isAuthenticated && !inAuthGroup && !isRootSplash) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && (inAuthGroup || isRootSplash)) {
      router.replace('/(tabs)/dashboard');
    }
  }, [isAuthenticated, isInitializing, segments]);

  if (isInitializing) {
    return (
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200' }}
        style={{ flex: 1 }}
      >
        <LinearGradient
          colors={['rgba(37, 99, 235, 0.95)', 'rgba(15, 23, 42, 0.98)']}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 36, fontWeight: '800', color: '#fff', marginBottom: 8 }}>
              WarehouseOS
            </Text>
            <Text style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', marginBottom: 32 }}>
              Inventory Management System
            </Text>
            <ActivityIndicator size="large" color="#fff" />
          </View>
        </LinearGradient>
      </ImageBackground>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <AuthGate>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="inventory/[skuId]"
            options={{
              headerShown: true,
              headerTitle: 'Product Details',
              headerBackTitle: 'Back',
              headerTintColor: colors.primary,
              headerStyle: { backgroundColor: colors.background },
              headerTitleStyle: { color: colors.text },
            }}
          />
          <Stack.Screen
            name="operations/receiving"
            options={{
              headerShown: true,
              headerTitle: 'Receiving',
              headerBackTitle: 'Back',
              headerTintColor: colors.primary,
              headerStyle: { backgroundColor: colors.background },
              headerTitleStyle: { color: colors.text },
            }}
          />
          <Stack.Screen
            name="operations/shipping"
            options={{
              headerShown: true,
              headerTitle: 'Shipping',
              headerBackTitle: 'Back',
              headerTintColor: colors.primary,
              headerStyle: { backgroundColor: colors.background },
              headerTitleStyle: { color: colors.text },
            }}
          />
        </Stack>
      </AuthGate>
    </>
  );
}