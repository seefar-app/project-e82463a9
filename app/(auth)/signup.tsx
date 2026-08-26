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
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import type { UserRole } from '@/types';

const roles: { value: UserRole; label: string }[] = [
  { value: 'manager', label: 'Manager' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'staff', label: 'Staff' },
];

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { signup, isSubmitting, authError, clearError } = useAuthStore();
  const { warehouses, fetchWarehouses } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('staff');
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchWarehouses();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (warehouses.length > 0 && !selectedWarehouse) {
      setSelectedWarehouse(warehouses[0].id);
    }
  }, [warehouses]);

  const handleSignup = async () => {
    setLocalError(null);
    clearError();

    if (!name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (!password) {
      setLocalError('Please create a password.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    if (!selectedWarehouse) {
      setLocalError('Please select a warehouse.');
      return;
    }

    const success = await signup(name.trim(), email.trim(), password, selectedRole, selectedWarehouse);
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
          source={{ uri: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=800' }}
          style={{ height: 180 }}
        >
          <LinearGradient
            colors={['rgba(37, 99, 235, 0.85)', 'rgba(37, 99, 235, 0.95)']}
            style={{
              flex: 1,
              paddingTop: insets.top + 12,
              paddingHorizontal: 24,
              justifyContent: 'flex-end',
              paddingBottom: 20,
            }}
          >
            <Pressable
              onPress={() => router.back()}
              style={{ position: 'absolute', top: insets.top + 12, left: 16 }}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </Pressable>
            <Text style={{ fontSize: 28, fontWeight: '800', color: '#fff' }}>Create Account</Text>
            <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
              Join your warehouse team
            </Text>
          </LinearGradient>
        </ImageBackground>

        <Animated.View style={{ opacity: fadeAnim, padding: 24 }}>
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (localError) setLocalError(null);
            }}
            icon="person-outline"
            autoCapitalize="words"
          />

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
            placeholder="Create a password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (localError) setLocalError(null);
            }}
            secureTextEntry
            icon="lock-closed-outline"
          />

          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (localError) setLocalError(null);
            }}
            secureTextEntry
            icon="lock-closed-outline"
          />

          {/* Role Selection */}
          <Text style={{ fontSize: 14, fontWeight: '500', color: colors.textSecondary, marginBottom: 8 }}>
            Role
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {roles.map((role) => (
              <Pressable
                key={role.value}
                onPress={() => setSelectedRole(role.value)}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  borderWidth: 1.5,
                  borderColor: selectedRole === role.value ? colors.primary : colors.border,
                  backgroundColor: selectedRole === role.value ? colors.primary + '10' : 'transparent',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: selectedRole === role.value ? colors.primary : colors.textSecondary,
                  }}
                >
                  {role.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Warehouse Selection */}
          <Text style={{ fontSize: 14, fontWeight: '500', color: colors.textSecondary, marginBottom: 8 }}>
            Warehouse
          </Text>
          {warehouses.length === 0 ? (
            <View
              style={{
                padding: 16,
                backgroundColor: colors.warningLight,
                borderRadius: 10,
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 14, color: colors.warning }}>
                No warehouses available yet. Please contact your administrator.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 8, marginBottom: 16 }}>
              {warehouses.map((wh) => (
                <Pressable
                  key={wh.id}
                  onPress={() => setSelectedWarehouse(wh.id)}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: selectedWarehouse === wh.id ? colors.primary : colors.border,
                    backgroundColor: selectedWarehouse === wh.id ? colors.primary + '10' : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: '600',
                      color: selectedWarehouse === wh.id ? colors.primary : colors.text,
                    }}
                  >
                    {wh.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                    {wh.address}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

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
            title="Create Account"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={warehouses.length === 0}
            onPress={handleSignup}
          />

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
            <Text style={{ color: colors.textSecondary }}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign In</Text>
              </Pressable>
            </Link>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}