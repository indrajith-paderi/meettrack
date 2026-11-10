import React, { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { spinnerIcon } from '../components/Spinner';
import { View, StyleSheet, Image, Linking } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Appbar,
  TextInput,
  Button,
  Avatar,
  IconButton,
  Text,
  Snackbar,
  Card,
  List,
  Divider,
  Switch,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { saveProfile } from '../db/repositories/profile';
import { shareBackupFile } from '../services/backup';
import { authenticate, getAppLockEnabled, isAppLockAvailable, setAppLockEnabled } from '../services/appLock';
import { moderateScale } from '../utils/responsive';
import { APP_NAME, DEVELOPER_NAME } from '../constants/app';
import { RootStackParamList } from '../navigation/types';

const AVATAR_SIZE = moderateScale(92);
const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

type Nav = NativeStackNavigationProp<RootStackParamList>;

// One accent per group, used for both that group's row-icon badges and any matching
// control color, so a glance at the screen reads as zones rather than a flat list.
const ACCENTS = {
  contact: '#2F5DE3', // primary
  data: '#2F5DE3',
  security: '#0E8F75', // secondary (teal)
  manage: '#DB8A33', // tertiary (amber)
  about: '#6B7280', // neutral slate
};

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

function RowIcon({ icon, tint }: { icon: Icon; tint: string }) {
  return (
    <View style={[styles.rowIcon, { backgroundColor: tint }]}>
      <MaterialCommunityIcons name={icon} size={18} color="#FFFFFF" />
    </View>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <Text variant="labelSmall" style={styles.sectionLabel}>
      {children.toUpperCase()}
    </Text>
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { profile, refreshProfile } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [appLockEnabled, setAppLockEnabledState] = useState(false);
  const [appLockAvailable, setAppLockAvailable] = useState(false);

  useEffect(() => {
    setName(profile?.name ?? '');
    setPhone(profile?.phone ?? '');
    setEmail(profile?.email ?? '');
    setPhotoUri(profile?.photoUri ?? null);
    if (profile && !profile.name) setEditing(true);
  }, [profile]);

  useEffect(() => {
    (async () => {
      const [enabled, available] = await Promise.all([getAppLockEnabled(), isAppLockAvailable()]);
      setAppLockEnabledState(enabled);
      setAppLockAvailable(available);
    })();
  }, []);

  const toggleAppLock = async (next: boolean) => {
    // Require auth to turn protection off, so someone else with the phone unlocked can't disable it.
    if (!next) {
      const ok = await authenticate();
      if (!ok) return;
    }
    await setAppLockEnabled(next);
    setAppLockEnabledState(next);
  };

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled && result.assets?.[0]) setPhotoUri(result.assets[0].uri);
  };

  const save = async () => {
    await saveProfile({ name, phone, email, photoUri });
    await refreshProfile();
    setEditing(false);
    setSnackbar('Profile saved');
  };

  const exportBackup = async () => {
    setExporting(true);
    try {
      await shareBackupFile();
    } catch {
      setSnackbar('Could not create the backup file');
    } finally {
      setExporting(false);
    }
  };

  const cancelEdit = () => {
    setName(profile?.name ?? '');
    setPhone(profile?.phone ?? '');
    setEmail(profile?.email ?? '');
    setPhotoUri(profile?.photoUri ?? null);
    setEditing(false);
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Profile" />
        {!editing ? <Appbar.Action icon="pencil-outline" onPress={() => setEditing(true)} /> : null}
      </AppHeader>
      <KeyboardAwareScrollView
        contentContainerStyle={{ ...styles.body, paddingBottom: 48 + insets.bottom }}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.photoWrap}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <Avatar.Text size={AVATAR_SIZE} label={(name || '?').charAt(0).toUpperCase()} />
            )}
            {editing ? (
              <IconButton icon="camera-outline" mode="contained-tonal" size={18} onPress={pickPhoto} style={styles.photoBtn} />
            ) : null}
          </View>
          {!editing ? (
            <View style={styles.heroTextCol}>
              <Text variant="headlineSmall" style={styles.heroName}>{name || 'Add your name'}</Text>
              {phone || email ? (
                <Text variant="bodyMedium" style={styles.heroSub}>
                  {[phone, email].filter(Boolean).join('  ·  ')}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        {editing ? (
          <Card style={styles.card} elevation={2}>
            <Card.Content>
              <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} style={styles.field} />
              <TextInput mode="outlined" label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.field} />
              <TextInput mode="outlined" label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.fieldLast} />
              <View style={styles.editActions}>
                <Button mode="outlined" onPress={cancelEdit} style={styles.editActionBtn}>
                  Cancel
                </Button>
                <Button mode="contained" onPress={save} style={styles.editActionBtn} contentStyle={{ height: 44 }}>
                  Save
                </Button>
              </View>
            </Card.Content>
          </Card>
        ) : (
          <>
            <SectionLabel>Contact</SectionLabel>
            <Card style={styles.card} elevation={2}>
              {phone ? (
                <List.Item
                  title={phone}
                  description="Phone"
                  left={() => <RowIcon icon="phone-outline" tint={ACCENTS.contact} />}
                  containerStyle={styles.listRow}
                  onPress={() => Linking.openURL(`tel:${phone}`)}
                />
              ) : null}
              {phone && email ? <Divider style={styles.rowDivider} /> : null}
              {email ? (
                <List.Item
                  title={email}
                  description="Email"
                  left={() => <RowIcon icon="email-outline" tint={ACCENTS.contact} />}
                  containerStyle={styles.listRow}
                  onPress={() => Linking.openURL(`mailto:${email}`)}
                />
              ) : null}
              {!phone && !email ? (
                <List.Item
                  title="Add a phone number and email"
                  left={() => <RowIcon icon="pencil-outline" tint={ACCENTS.contact} />}
                  onPress={() => setEditing(true)}
                />
              ) : null}
            </Card>
          </>
        )}

        <SectionLabel>Your data</SectionLabel>
        <Card style={styles.card} elevation={2}>
          <Card.Content>
            <Text variant="bodySmall" style={styles.hint}>
              Export everything (profile, contacts, locations, meetings & notes) to one file. Keep it
              somewhere safe, this is how you move to a new phone.
            </Text>
            <Button
              mode="contained-tonal"
              icon={exporting ? spinnerIcon : 'export-variant'}
              onPress={exportBackup}
              disabled={exporting}
              style={styles.exportBtn}
              buttonColor="#E1E8FC"
              textColor={ACCENTS.data}
            >
              Export backup
            </Button>
          </Card.Content>
        </Card>

        <SectionLabel>Security</SectionLabel>
        <Card style={styles.card} elevation={2}>
          <List.Item
            title="App Lock"
            description={
              appLockAvailable
                ? 'Require your fingerprint, face, or device PIN to open MeetTrack'
                : 'Set up a fingerprint, face unlock, or screen lock on your device to use this'
            }
            descriptionNumberOfLines={2}
            left={() => <RowIcon icon="lock-outline" tint={ACCENTS.security} />}
            right={() => (
              <Switch
                value={appLockEnabled && appLockAvailable}
                disabled={!appLockAvailable}
                onValueChange={toggleAppLock}
                color={ACCENTS.security}
              />
            )}
            containerStyle={styles.listRow}
          />
        </Card>

        <SectionLabel>Manage data</SectionLabel>
        <Card style={styles.card} elevation={2}>
          <List.Item
            title="Location Types"
            left={() => <RowIcon icon="shape-outline" tint={ACCENTS.manage} />}
            onPress={() => navigation.navigate('ManageMasters', { kind: 'locationType' })}
          />
          <Divider style={styles.rowDivider} />
          <List.Item
            title="Departments"
            left={() => <RowIcon icon="sitemap-outline" tint={ACCENTS.manage} />}
            onPress={() => navigation.navigate('ManageMasters', { kind: 'department' })}
          />
          <Divider style={styles.rowDivider} />
          <List.Item
            title="Positions"
            left={() => <RowIcon icon="briefcase-outline" tint={ACCENTS.manage} />}
            onPress={() => navigation.navigate('ManageMasters', { kind: 'position' })}
          />
        </Card>

        <SectionLabel>About</SectionLabel>
        <Card style={styles.card} elevation={2}>
          <Card.Content style={styles.aboutContent}>
            <Text variant="titleMedium" style={styles.appName}>{APP_NAME}</Text>
            <Text variant="bodySmall" style={styles.version}>Version {APP_VERSION}</Text>
            <Text variant="bodyMedium" style={styles.developedBy}>Developed by {DEVELOPER_NAME}</Text>
          </Card.Content>
          <Divider />
          <List.Item
            title="Privacy Policy"
            left={() => <RowIcon icon="shield-check-outline" tint={ACCENTS.about} />}
            onPress={() => navigation.navigate('LegalDoc', { kind: 'privacy' })}
          />
          <Divider style={styles.rowDivider} />
          <List.Item
            title="Terms & Conditions"
            left={() => <RowIcon icon="file-document-outline" tint={ACCENTS.about} />}
            onPress={() => navigation.navigate('LegalDoc', { kind: 'terms' })}
          />
          <Divider style={styles.rowDivider} />
          <List.Item
            title="Open Source Licenses"
            left={() => <RowIcon icon="certificate-outline" tint={ACCENTS.about} />}
            onPress={() => navigation.navigate('Licenses')}
          />
        </Card>
      </KeyboardAwareScrollView>
      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar(null)} duration={2500}>
        {snackbar}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { paddingHorizontal: 16, paddingTop: 20 },
  hero: { alignItems: 'center', marginBottom: 24 },
  photoWrap: { width: AVATAR_SIZE, height: AVATAR_SIZE },
  photo: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  photoBtn: { position: 'absolute', right: -6, bottom: -6, margin: 0, backgroundColor: '#fff' },
  heroTextCol: { alignItems: 'center', marginTop: 14 },
  heroName: { fontWeight: '700', color: '#1C1E26' },
  heroSub: { marginTop: 4, color: '#6B7280' },
  sectionLabel: {
    color: '#9AA3B5',
    fontWeight: '700',
    letterSpacing: 0.8,
    marginLeft: 6,
    marginBottom: 8,
    marginTop: 4,
  },
  card: { borderRadius: 16, marginBottom: 20, backgroundColor: '#FFFFFF' },
  rowDivider: { marginLeft: 66 },
  // marginLeft is required: List.Item has no left padding of its own. It hands the inset to
  // the `left` element via a style prop (which List.Icon applies, but a custom view does not),
  // so without this the badge sits flush against the card edge.
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    marginLeft: 16,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listRow: { alignItems: 'center' },
  hint: { color: '#9AA3B5', marginBottom: 14 },
  exportBtn: { borderRadius: 12 },
  field: { marginBottom: 12 },
  fieldLast: { marginBottom: 4 },
  editActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  editActionBtn: { flex: 1, borderRadius: 12 },
  aboutContent: { alignItems: 'center', paddingVertical: 8 },
  appName: { fontWeight: '700' },
  version: { color: '#9AA3B5', marginTop: 2 },
  developedBy: { marginTop: 10, color: '#374151' },
});
