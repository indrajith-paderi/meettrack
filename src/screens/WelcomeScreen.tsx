import React, { useState } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text, Button, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { saveProfile } from '../db/repositories/profile';
import { restoreFromGoogleDrive } from '../services/backup';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: Props) {
  const { refreshProfile } = useApp();
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createFresh = async () => {
    // A blank profile is enough to enter the app; details can be filled in from the Profile tab any time.
    await saveProfile({});
    await refreshProfile();
  };

  const restore = async () => {
    setError(null);
    setRestoring(true);
    try {
      await restoreFromGoogleDrive();
      await refreshProfile();
    } catch (e: any) {
      setError(e?.message ?? 'Restore failed. Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <MaterialCommunityIcons name="calendar-check" size={72} color="#2F5DE3" />
        <Text variant="headlineMedium" style={styles.title}>
          MeetTrack
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Contacts, events and meetings, all on your device.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button mode="contained" onPress={createFresh} style={styles.btn} contentStyle={styles.btnContent}>
          Create new account
        </Button>
        <Button
          mode="outlined"
          onPress={restore}
          style={styles.btn}
          contentStyle={styles.btnContent}
          disabled={restoring}
        >
          {restoring ? <ActivityIndicator /> : 'Restore from Google Drive'}
        </Button>
        {error ? (
          <Text variant="bodySmall" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Text variant="bodySmall" style={styles.hint}>
          Only one account can exist on this device at a time.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC', padding: 24, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: 96 },
  title: { marginTop: 16, fontWeight: '700' },
  subtitle: { marginTop: 8, color: '#6B7280', textAlign: 'center' },
  actions: { marginBottom: 48 },
  btn: { marginBottom: 12, borderRadius: 12 },
  btnContent: { height: 48 },
  error: { color: '#E64848', textAlign: 'center', marginTop: 4 },
  hint: { color: '#9AA3B5', textAlign: 'center', marginTop: 16 },
});
