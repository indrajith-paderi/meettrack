import React, { useState } from 'react';
import { View } from 'react-native';
import { Text, Button, TextInput } from 'react-native-paper';
import { spinnerIcon } from '../components/Spinner';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { saveProfile } from '../db/repositories/profile';
import { pickAndRestoreBackup } from '../services/backup';
import { makeStyles, useColors } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;
type Mode = 'choose' | 'create';

export default function WelcomeScreen({ navigation }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const { refreshProfile } = useApp();
  const [mode, setMode] = useState<Mode>('choose');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProfile = async () => {
    await saveProfile({ name: name || null, phone: phone || null, email: email || null });
    await refreshProfile();
  };

  const restore = async () => {
    setError(null);
    setRestoring(true);
    try {
      const result = await pickAndRestoreBackup();
      if (result.status === 'restored') {
        await refreshProfile();
      } else if (result.status === 'error') {
        setError(result.message ?? 'Restore failed. Please try again.');
      }
    } catch (e: any) {
      setError(e?.message ?? 'Restore failed. Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  if (mode === 'create') {
    return (
      <View style={styles.container}>
        <KeyboardAwareScrollView contentContainerStyle={styles.formScroll} enableOnAndroid extraScrollHeight={24}>
          <Text variant="headlineSmall" style={styles.formTitle}>Set up your profile</Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            This is just for you, it is never shared. You can always edit it later from the Profile tab.
          </Text>
          <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} style={styles.field} />
          <TextInput mode="outlined" label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.field} />
          <TextInput mode="outlined" label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.field} />
          <Button mode="contained" onPress={createProfile} style={styles.btn} contentStyle={styles.btnContent}>
            Continue
          </Button>
          <Button mode="text" onPress={() => setMode('choose')} style={styles.backBtn}>
            Back
          </Button>
        </KeyboardAwareScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <MaterialCommunityIcons name="calendar-check" size={72} color={colors.primary} />
        <Text variant="headlineMedium" style={styles.title}>
          MeetTrack
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Contacts, locations and meetings, all on your device.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button mode="contained" onPress={() => setMode('create')} style={styles.btn} contentStyle={styles.btnContent}>
          Create
        </Button>
        <Button
          mode="outlined"
          onPress={restore}
          style={styles.btn}
          contentStyle={styles.btnContent}
          disabled={restoring}
          icon={restoring ? spinnerIcon : undefined}
        >
          {restoring ? 'Restoring…' : 'Proceed from Backup'}
        </Button>
        {error ? (
          <Text variant="bodySmall" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Text variant="bodySmall" style={styles.hint}>
          Everything stays on this device, nothing is sent anywhere.
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background, padding: 24, justifyContent: 'space-between' },
  hero: { alignItems: 'center', marginTop: 96 },
  title: { marginTop: 16, fontWeight: '700' },
  subtitle: { marginTop: 8, color: c.textMuted, textAlign: 'center' },
  actions: { marginBottom: 48 },
  btn: { marginBottom: 12, borderRadius: 12 },
  btnContent: { height: 48 },
  hint: { color: c.textFaint, textAlign: 'center', marginTop: 4 },
  error: { color: c.error, textAlign: 'center', marginTop: 4 },
  formScroll: { padding: 24, paddingTop: 72, flexGrow: 1 },
  formTitle: { fontWeight: '700' },
  field: { marginTop: 16 },
  backBtn: { marginTop: 4 },
}));
