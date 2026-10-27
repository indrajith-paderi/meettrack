import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Alert, Linking } from 'react-native';
import {
  Appbar,
  TextInput,
  Button,
  Avatar,
  IconButton,
  Text,
  ActivityIndicator,
  Snackbar,
  Card,
  List,
  Divider,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';
import dayjs from 'dayjs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { saveProfile } from '../db/repositories/profile';
import { backupToGoogleDrive } from '../services/backup';
import { isGoogleSignedIn, signOutGoogle } from '../services/googleAuth';
import { moderateScale } from '../utils/responsive';
import { APP_NAME, DEVELOPER_EMAIL, DEVELOPER_NAME } from '../constants/app';
import { RootStackParamList } from '../navigation/types';

const AVATAR_SIZE = moderateScale(84);
const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const { profile, refreshProfile } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [lastBackup, setLastBackup] = useState<string | null>(null);

  useEffect(() => {
    setName(profile?.name ?? '');
    setPhone(profile?.phone ?? '');
    setEmail(profile?.email ?? '');
    setPhotoUri(profile?.photoUri ?? null);
  }, [profile]);

  useEffect(() => {
    isGoogleSignedIn().then(setSignedIn);
  }, []);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled && result.assets?.[0]) setPhotoUri(result.assets[0].uri);
  };

  const save = async () => {
    await saveProfile({ name, phone, email, photoUri });
    await refreshProfile();
    setSnackbar('Profile saved');
  };

  const backupNow = async () => {
    setBackingUp(true);
    try {
      await backupToGoogleDrive();
      setSignedIn(true);
      setLastBackup(dayjs().format('DD MMM YYYY, hh:mm A'));
      setSnackbar('Backup completed');
    } catch (e: any) {
      setSnackbar(e?.message ?? 'Backup failed');
    } finally {
      setBackingUp(false);
    }
  };

  const signOut = () => {
    Alert.alert('Sign out of Google', 'This only disconnects Drive backup, your local data stays.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        onPress: async () => {
          await signOutGoogle();
          setSignedIn(false);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.Content title="Profile" />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.photoRow}>
          <View style={styles.photoWrap}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <Avatar.Text size={AVATAR_SIZE} label={(name || '?').charAt(0).toUpperCase()} />
            )}
            <IconButton icon="camera-outline" mode="contained-tonal" size={18} onPress={pickPhoto} style={styles.photoBtn} />
          </View>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Your details</Text>
            <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} style={styles.field} />
            <TextInput mode="outlined" label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.field} />
            <TextInput mode="outlined" label="Email (for backup)" value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.field} />
            <Button mode="contained" onPress={save} style={styles.save} contentStyle={{ height: 48 }}>
              Save profile
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Google Drive backup</Text>
            <Text variant="bodySmall" style={styles.hint}>
              {signedIn ? 'Connected to Google Drive.' : 'Not connected yet.'}
              {lastBackup ? ` Last backup: ${lastBackup}` : ''}
            </Text>
            <Button
              mode="outlined"
              icon="cloud-upload-outline"
              onPress={backupNow}
              disabled={backingUp}
              style={styles.field}
            >
              {backingUp ? <ActivityIndicator /> : 'Backup now'}
            </Button>
            {signedIn ? (
              <Button mode="text" onPress={signOut} compact style={styles.signOutBtn}>
                Sign out of Google
              </Button>
            ) : null}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content style={styles.aboutContent}>
            <Text variant="titleMedium" style={styles.appName}>{APP_NAME}</Text>
            <Text variant="bodySmall" style={styles.version}>Version {APP_VERSION}</Text>
            <Text variant="bodyMedium" style={styles.developedBy}>
              Developed by {DEVELOPER_NAME}
            </Text>
            <Button
              mode="text"
              compact
              onPress={() => Linking.openURL(`mailto:${DEVELOPER_EMAIL}`)}
              style={styles.contactBtn}
            >
              {DEVELOPER_EMAIL}
            </Button>
          </Card.Content>
          <Divider />
          <List.Item
            title="Privacy Policy"
            left={() => <List.Icon icon="shield-check-outline" />}
            onPress={() => navigation.navigate('LegalDoc', { kind: 'privacy' })}
          />
          <List.Item
            title="Terms & Conditions"
            left={() => <List.Icon icon="file-document-outline" />}
            onPress={() => navigation.navigate('LegalDoc', { kind: 'terms' })}
          />
          <List.Item
            title="Open Source Licenses"
            left={() => <List.Icon icon="code-tags" />}
            onPress={() => navigation.navigate('Licenses')}
          />
        </Card>
      </ScrollView>
      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar(null)} duration={2500}>
        {snackbar}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { padding: 16, paddingBottom: 48 },
  photoRow: { alignItems: 'center', marginBottom: 20 },
  photoWrap: { width: AVATAR_SIZE, height: AVATAR_SIZE },
  photo: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  photoBtn: { position: 'absolute', right: -10, bottom: -10, margin: 0, backgroundColor: '#fff' },
  card: { borderRadius: 12, marginBottom: 16 },
  cardTitle: { marginBottom: 12 },
  field: { marginBottom: 12 },
  save: { marginTop: 4, borderRadius: 12 },
  hint: { marginBottom: 10, color: '#9AA3B5' },
  signOutBtn: { alignSelf: 'flex-start', marginTop: -4 },
  aboutContent: { alignItems: 'center', paddingVertical: 8 },
  appName: { fontWeight: '700' },
  version: { color: '#9AA3B5', marginTop: 2 },
  developedBy: { marginTop: 10, color: '#374151' },
  contactBtn: { marginTop: 2 },
});
