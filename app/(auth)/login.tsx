import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Animated,
  ImageBackground,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import type { UserRole } from '@/types';

const roles: { value: UserRole; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'manager', label: 'Manager', icon: 'person-circle-outline' },
  { value: 'supervisor', label: 'Supervisor', icon: 'shield-outline' },
  { value: 'staff', label: 'Staff', icon: 'person-outline' },
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { login, isSubmitting, authError, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('staff');
  const [localError, setLocalError] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleLogin = async () => {
    setLocalError(null);
    clearError();

    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    const success = await login(email.trim(), password, selectedRole);
    if (success) {
      router.replace('/(tabs)/dashboard');
    }
  };

  const displayError = localError || authError;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <ImageBackground
          source={{ uri: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800' }}
          style={{ height: 220 }}
        >
          <LinearGradient
            colors={['rgba(37, 99, 235, 0.85)', 'rgba(37, 99, 235, 0.95)']}
            style={{
              flex: 1,
              paddingTop: insets.top + 16,
              paddingHorizontal: 24,
              justifyContent: 'flex-end',
              paddingBottom: 24,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Ionicons name="cube" size={32} color="#fff" />
              <Text style={{ fontSize: 24, fontWeight: '700', color: '#fff', marginLeft: 10 }}>
                WarehouseOS
              </Text>
            </View>
            <Text style={{ fontSize: 32, fontWeight: '800', color: '#fff' }}>Welcome Back</Text>
            <Text style={{ fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
              Sign in to manage your warehouse
            </Text>
          </LinearGradient>
        </ImageBackground>

        <Animated.View
          style={{
            opacity: fadeAnim,
            padding: 24,
            flex: 1,
          }}
        >
          {/* Role Selection */}
          <Text style={{ fontSize: 14, fontWeight: '500', color: colors.textSecondary, marginBottom: 12 }}>
            Select your role
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
            {roles.map((role) => (
              <Pressable
                key={role.value}
                onPress={() => setSelectedRole(role.value)}
                style={{
                  flex: 1,
                  paddingVertical: 14,
                  paddingHorizontal: 8,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: selectedRole === role.value ? colors.primary : colors.border,
                  backgroundColor: selectedRole === role.value ? colors.primary + '10' : colors.backgroundSecondary,
                  alignItems: 'center',
                }}
              >
                <Ionicons
                  name={role.icon}
                  size={24}
                  color={selectedRole === role.value ? colors.primary : colors.textMuted}
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: selectedRole === role.value ? colors.primary : colors.textSecondary,
                    marginTop: 6,
                  }}
                >
                  {role.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Demo Hint */}
          <View
            style={{
              backgroundColor: colors.infoLight,
              padding: 12,
              borderRadius: 10,
              marginBottom: 20,
            }}
          >
            <Text style={{ fontSize: 12, color: colors.info, fontWeight: '500' }}>
              Demo: Use {selectedRole}@warehouse.com with any password (6+ chars)
            </Text>
          </View>

          {/* Form */}
          <Input
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (localError) setLocalError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            icon="mail-outline"
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (localError) setLocalError(null);
            }}
            secureTextEntry
            icon="lock-closed-outline"
          />

          {/* Error Message */}
          {displayError && (
            <View
              style={{
                backgroundColor: colors.errorLight,
                padding: 12,
                borderRadius: 10,
                marginBottom: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Ionicons name="alert-circle" size={20} color={colors.error} />
              <Text style={{ flex: 1, fontSize: 14, color: colors.error }}>{displayError}</Text>
            </View>
          )}

          <Button
            title="Sign In"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            onPress={handleLogin}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24 }}>
            <Text style={{ color: colors.textSecondary }}>Don't have an account? </Text>
            <Link href="/(auth)/signup" asChild>
              <Pressable>
                <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign Up</Text>
              </Pressable>
            </Link>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}