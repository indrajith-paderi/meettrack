import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { authenticate, getAppLockEnabled, isAppLockAvailable } from '../services/appLock';

type Status = 'checking' | 'locked' | 'unlocked';
type Method = 'face' | 'fingerprint' | 'device';

const METHOD_COPY: Record<Method, { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string }> = {
  face: { icon: 'face-recognition', label: 'Face ID' },
  fingerprint: { icon: 'fingerprint', label: 'your fingerprint' },
  device: { icon: 'shield-lock-outline', label: 'your device PIN' },
};

async function detectMethod(): Promise<Method> {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return 'face';
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return 'fingerprint';
  return 'device';
}

export default function AppLockGate({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>('checking');
  const [method, setMethod] = useState<Method>('device');

  const tryUnlock = useCallback(async () => {
    const success = await authenticate();
    setStatus(success ? 'unlocked' : 'locked');
  }, []);

  useEffect(() => {
    (async () => {
      const [enabled, available, detectedMethod] = await Promise.all([
        getAppLockEnabled(),
        isAppLockAvailable(),
        detectMethod(),
      ]);
      setMethod(detectedMethod);
      if (!enabled || !available) {
        setStatus('unlocked');
        return;
      }
      setStatus('locked');
      await tryUnlock();
    })();
  }, [tryUnlock]);

  if (status === 'unlocked') return <>{children}</>;

  const { icon, label } = METHOD_COPY[method];

  return (
    <View style={[styles.container, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <MaterialCommunityIcons name={icon} size={44} color="#2F5DE3" />
        </View>
        <Text variant="headlineSmall" style={styles.title}>Welcome back</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          {status === 'checking' ? 'Checking device security…' : `Unlock with ${label} to continue.`}
        </Text>
      </View>

      <View style={styles.actions}>
        {status === 'checking' ? (
          <ActivityIndicator size="small" color="#2F5DE3" />
        ) : (
          <>
            <Button mode="contained" icon={icon} onPress={tryUnlock} style={styles.btn} contentStyle={styles.btnContent}>
              Unlock
            </Button>
            <Text variant="bodySmall" style={styles.hint}>
              Your contacts and meetings stay locked until you do.
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC', paddingHorizontal: 32, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: 96 },
  badge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#E1E8FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontWeight: '700', color: '#1C1E26', marginBottom: 8, textAlign: 'center' },
  subtitle: { color: '#6B7280', textAlign: 'center' },
  actions: { alignItems: 'center' },
  btn: { borderRadius: 12, alignSelf: 'stretch' },
  btnContent: { height: 48 },
  hint: { color: '#9AA3B5', textAlign: 'center', marginTop: 12 },
});
