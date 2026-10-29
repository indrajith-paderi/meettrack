import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authenticate, getAppLockEnabled, isAppLockAvailable } from '../services/appLock';

type Status = 'checking' | 'locked' | 'unlocked';

export default function AppLockGate({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<Status>('checking');

  const tryUnlock = useCallback(async () => {
    const success = await authenticate();
    setStatus(success ? 'unlocked' : 'locked');
  }, []);

  useEffect(() => {
    (async () => {
      const [enabled, available] = await Promise.all([getAppLockEnabled(), isAppLockAvailable()]);
      if (!enabled || !available) {
        setStatus('unlocked');
        return;
      }
      setStatus('locked');
      await tryUnlock();
    })();
  }, [tryUnlock]);

  if (status === 'unlocked') return <>{children}</>;

  if (status === 'checking') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={[styles.center, { paddingBottom: insets.bottom + 24 }]}>
      <Text variant="headlineSmall" style={styles.title}>MeetTrack is locked</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        Unlock with your fingerprint, face, or device PIN to continue.
      </Text>
      <Button mode="contained" onPress={tryUnlock} style={styles.button} contentStyle={{ height: 44 }}>
        Unlock
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FC', paddingHorizontal: 32 },
  title: { fontWeight: '700', color: '#1C1E26', marginBottom: 8, textAlign: 'center' },
  subtitle: { color: '#6B7280', textAlign: 'center', marginBottom: 24 },
  button: { borderRadius: 12, alignSelf: 'stretch' },
});
