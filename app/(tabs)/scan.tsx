import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import type { Inventory } from '@/types';

type ScanMode = 'lookup' | 'receive' | 'ship' | 'transfer';

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const [permission, requestPermission] = useCameraPermissions();
  const { inventory, getInventoryById } = useStore();

  const [scanMode, setScanMode] = useState<ScanMode>('lookup');
  const [isScanning, setIsScanning] = useState(true);
  const [scannedItem, setScannedItem] = useState<Inventory | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string>('');

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  useEffect(() => {
    if (scannedItem) {
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [scannedItem]);

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (!isScanning || data === lastScannedCode) return;

    setLastScannedCode(data);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Simulate finding item - in real app, lookup by barcode
    const mockSkus = inventory.map((i) => i.skuId);
    const foundItem = inventory.find((i) => i.skuId === data || mockSkus.includes(data));

    if (foundItem) {
      setScannedItem(foundItem);
      setIsScanning(false);
    } else {
      // Demo: just grab the first item for demo purposes
      if (inventory.length > 0) {
        setScannedItem(inventory[0]);
        setIsScanning(false);
      } else {
        Alert.alert('Item Not Found', `No item found for code: ${data}`);
      }
    }
  };

  const handleContinueScan = () => {
    setScannedItem(null);
    setIsScanning(true);
    setLastScannedCode('');
  };

  const handleViewDetails = () => {
    if (scannedItem) {
      router.push(`/inventory/${scannedItem.skuId}`);
    }
  };

  const modes: { value: ScanMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { value: 'lookup', label: 'Lookup', icon: 'search-outline' },
    { value: 'receive', label: 'Receive', icon: 'arrow-down-outline' },
    { value: 'ship', label: 'Ship', icon: 'arrow-up-outline' },
    { value: 'transfer', label: 'Transfer', icon: 'swap-horizontal-outline' },
  ];

  if (!permission) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.text }}>Loading camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 24,
            backgroundColor: colors.primary + '15',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <Ionicons name="camera-outline" size={40} color={colors.primary} />
        </View>
        <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8, textAlign: 'center' }}>
          Camera Access Required
        </Text>
        <Text style={{ fontSize: 15, color: colors.textSecondary, textAlign: 'center', marginBottom: 24 }}>
          We need camera access to scan barcodes and QR codes for inventory management.
        </Text>
        <Button title="Grant Camera Access" variant="primary" size="lg" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
        }}
        onBarcodeScanned={isScanning ? handleBarCodeScanned : undefined}
      />

      {/* Overlay */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        {/* Top Bar */}
        <LinearGradient
          colors={['rgba(0,0,0,0.8)', 'transparent']}
          style={{ paddingTop: insets.top, paddingHorizontal: 20, paddingBottom: 40 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 24, fontWeight: '700', color: '#fff' }}>Scan</Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(255,255,255,0.2)',
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 20,
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: isScanning ? '#10b981' : '#f59e0b',
                  marginRight: 8,
                }}
              />
              <Text style={{ fontSize: 13, color: '#fff', fontWeight: '500' }}>
                {isScanning ? 'Ready to Scan' : 'Paused'}
              </Text>
            </View>
          </View>

          {/* Mode Selector */}
          <View style={{ flexDirection: 'row', marginTop: 20, gap: 8 }}>
            {modes.map((mode) => (
              <Pressable
                key={mode.value}
                onPress={() => setScanMode(mode.value)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: scanMode === mode.value ? '#fff' : 'rgba(255,255,255,0.15)',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Ionicons name={mode.icon} size={16} color={scanMode === mode.value ? '#2563eb' : '#fff'} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: scanMode === mode.value ? '#2563eb' : '#fff',
                  }}
                >
                  {mode.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </LinearGradient>

        {/* Scan Frame */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            style={{
              width: 280,
              height: 280,
              transform: [{ scale: pulseAnim }],
            }}
          >
            <View style={{ flex: 1, flexDirection: 'row' }}>
              <View style={{ width: 40, height: 40, borderLeftWidth: 4, borderTopWidth: 4, borderColor: '#fff', borderTopLeftRadius: 16 }} />
              <View style={{ flex: 1 }} />
              <View style={{ width: 40, height: 40, borderRightWidth: 4, borderTopWidth: 4, borderColor: '#fff', borderTopRightRadius: 16 }} />
            </View>
            <View style={{ flex: 1 }} />
            <View style={{ flex: 1, flexDirection: 'row' }}>
              <View style={{ width: 40, height: 40, borderLeftWidth: 4, borderBottomWidth: 4, borderColor: '#fff', borderBottomLeftRadius: 16 }} />
              <View style={{ flex: 1 }} />
              <View style={{ width: 40, height: 40, borderRightWidth: 4, borderBottomWidth: 4, borderColor: '#fff', borderBottomRightRadius: 16 }} />
            </View>
          </Animated.View>
          <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 20, fontSize: 15 }}>
            Position barcode within the frame
          </Text>
        </View>

        {/* Bottom Sheet for Scanned Item */}
        {scannedItem && (
          <Animated.View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              transform: [{ translateY: slideAnim }],
            }}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.9)']}
              style={{ paddingTop: 60 }}
            >
              <View
                style={{
                  backgroundColor: colors.card,
                  borderTopLeftRadius: 24,
                  borderTopRightRadius: 24,
                  padding: 20,
                  paddingBottom: insets.bottom + 20,
                }}
              >
                <View style={{ alignItems: 'center', marginBottom: 16 }}>
                  <View style={{ width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2 }} />
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                  <View
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 16,
                      backgroundColor: colors.success + '20',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="checkmark-circle" size={36} color={colors.success} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 16 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
                      {scannedItem.productName}
                    </Text>
                    <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>
                      {scannedItem.skuId} • {scannedItem.binLocation}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                      <Badge type="inventory" value={scannedItem.status} />
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {scannedItem.quantity} units
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <Button
                    title="Scan Another"
                    variant="outline"
                    size="lg"
                    icon="scan-outline"
                    onPress={handleContinueScan}
                    fullWidth
                  />
                  <Button
                    title="View Details"
                    variant="primary"
                    size="lg"
                    icon="arrow-forward"
                    iconPosition="right"
                    onPress={handleViewDetails}
                    fullWidth
                  />
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        )}
      </View>
    </View>
  );
}