import React, { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Appbar, Avatar, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppHeader from '../components/AppHeader';
import { SettingsGroup, SettingsRow } from '../components/Settings';
import { useApp } from '../context/AppContext';
import { saveProfile } from '../db/repositories/profile';
import { getAppLockEnabled } from '../services/appLock';
import { APP_NAME, DEVELOPER_NAME } from '../constants/app';
import { RootStackParamList } from '../navigation/types';
import { makeStyles, ThemeMode, useColors, useThemeMode } from '../theme/ThemeProvider';
import { moderateScale } from '../utils/responsive';

const AVATAR_SIZE = moderateScale(96);
const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const styles = useStyles();
  const colors = useColors();
  const { profile, refreshProfile } = useApp();
  const { mode } = useThemeMode();
  const [appLockOn, setAppLockOn] = useState(false);

  // The lock is toggled on its own page, so re-read it whenever Profile comes back into view.
  useFocusEffect(
    useCallback(() => {
      getAppLockEnabled().then(setAppLockOn).catch(() => {});
    }, []),
  );

  const name = profile?.name?.trim() ?? '';

  const changePhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [1, 1] });
    if (result.canceled || !result.assets?.[0]) return;
    await saveProfile({
      name: profile?.name ?? '',
      phone: profile?.phone ?? '',
      email: profile?.email ?? '',
      photoUri: result.assets[0].uri,
    });
    await refreshProfile();
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Profile" />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 40 + insets.bottom }]}>
        <View style={styles.hero}>
          <Pressable onPress={changePhoto} accessibilityRole="button" accessibilityLabel="Change profile photo">
            {profile?.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.photo} />
            ) : (
              <Avatar.Text size={AVATAR_SIZE} label={(name || '?').charAt(0).toUpperCase()} style={styles.avatar} color={colors.onPrimaryContainer} />
            )}
            <View style={styles.cameraBadge}>
              <MaterialCommunityIcons name="camera" size={14} color={colors.onPrimary} />
            </View>
          </Pressable>
          <Text variant="headlineSmall" style={styles.name} numberOfLines={1}>
            {name || 'Add your name'}
          </Text>
          <Pressable onPress={() => navigation.navigate('EditProfile')} hitSlop={10} style={styles.editLink}>
            <Text variant="labelLarge" style={styles.editLinkText}>
              Edit profile
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
          </Pressable>
        </View>

        <SettingsGroup title="Preferences">
          <SettingsRow
            icon="palette-outline"
            tone="followUp"
            title="Appearance"
            value={THEME_MODE_LABELS[mode]}
            onPress={() => navigation.navigate('Appearance')}
          />
          <SettingsRow
            icon="lock-outline"
            tone="success"
            title="App Lock"
            value={appLockOn ? 'On' : 'Off'}
            onPress={() => navigation.navigate('AppLock')}
          />
        </SettingsGroup>

        <SettingsGroup title="Data">
          <SettingsRow icon="format-list-bulleted" tone="warning" title="Manage lists" onPress={() => navigation.navigate('ManageLists')} />
          <SettingsRow icon="cloud-upload-outline" tone="primary" title="Backup & restore" onPress={() => navigation.navigate('Backup')} />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow icon="information-outline" tone="neutral" title={`About ${APP_NAME}`} onPress={() => navigation.navigate('About')} />
        </SettingsGroup>

        <Text variant="labelSmall" style={styles.footer}>
          {APP_NAME} {APP_VERSION} · By {DEVELOPER_NAME}
        </Text>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { paddingHorizontal: 16, paddingTop: 28 },
  hero: { alignItems: 'center', marginBottom: 30 },
  photo: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  avatar: { backgroundColor: c.primaryContainer },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: c.primary,
    borderWidth: 3,
    borderColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { marginTop: 14, fontWeight: '700', color: c.onSurface, maxWidth: '90%' },
  editLink: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  editLinkText: { color: c.primary },
  footer: { textAlign: 'center', color: c.textFaint, marginTop: 4 },
}));
