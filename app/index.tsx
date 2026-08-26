import React, { useRef, useEffect } from 'react';
import { View, Text, ImageBackground, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { Ionicons } from '@expo/vector-icons';

const { height } = Dimensions.get('window');

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isAuthenticated, isInitializing } = useAuthStore();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleGetStarted = () => {
    router.replace('/(auth)/login');
  };

  if (isInitializing) {
    return null;
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200' }}
      style={{ flex: 1 }}
    >
      <LinearGradient
        colors={['rgba(37, 99, 235, 0.4)', 'rgba(15, 23, 42, 0.95)']}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          {/* Logo Section */}
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              style={{
                transform: [{ scale: logoScale }],
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 28,
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                }}
              >
                <Ionicons name="cube" size={56} color="#fff" />
              </View>
              <Text style={{ fontSize: 40, fontWeight: '800', color: '#fff', letterSpacing: -1 }}>
                WarehouseOS
              </Text>
              <Text style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 8 }}>
                Smart Inventory Management
              </Text>
            </Animated.View>
          </View>

          {/* Features Section */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              paddingHorizontal: 24,
              paddingBottom: 32,
            }}
          >
            <View style={{ marginBottom: 32 }}>
              {[
                { icon: 'barcode-outline', text: 'Real-time barcode scanning' },
                { icon: 'analytics-outline', text: 'Live inventory tracking' },
                { icon: 'people-outline', text: 'Team task management' },
                { icon: 'notifications-outline', text: 'Smart low-stock alerts' },
              ].map((feature, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 16,
                    gap: 16,
                  }}
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: 'rgba(255,255,255,0.15)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name={feature.icon as any} size={22} color="#fff" />
                  </View>
                  <Text style={{ fontSize: 16, color: 'rgba(255,255,255,0.9)', fontWeight: '500' }}>
                    {feature.text}
                  </Text>
                </View>
              ))}
            </View>

            <Button
              title="Get Started"
              variant="primary"
              size="lg"
              fullWidth
              icon="arrow-forward"
              iconPosition="right"
              onPress={handleGetStarted}
            />

            <Text
              style={{
                textAlign: 'center',
                color: 'rgba(255,255,255,0.5)',
                fontSize: 13,
                marginTop: 16,
              }}
            >
              Trusted by 500+ warehouses worldwide
            </Text>
          </Animated.View>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
}