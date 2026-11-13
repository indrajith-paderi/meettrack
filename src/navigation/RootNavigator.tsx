import React, { useMemo } from 'react';
import { View } from 'react-native';
import { LoadingView } from '../components/Spinner';
import { Button, Text } from 'react-native-paper';
import { DarkTheme, DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useApp } from '../context/AppContext';
import WelcomeScreen from '../screens/WelcomeScreen';
import MainTabs from './MainTabs';
import ContactFormScreen from '../screens/ContactFormScreen';
import ContactDetailScreen from '../screens/ContactDetailScreen';
import LocationFormScreen from '../screens/LocationFormScreen';
import LocationDetailScreen from '../screens/LocationDetailScreen';
import ManageMastersScreen from '../screens/ManageMastersScreen';
import MeetingFormScreen from '../screens/MeetingFormScreen';
import MeetingDetailScreen from '../screens/MeetingDetailScreen';
import LegalDocScreen from '../screens/LegalDocScreen';
import LicensesScreen from '../screens/LicensesScreen';
import ImportContactsScreen from '../screens/ImportContactsScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import AppearanceScreen from '../screens/profile/AppearanceScreen';
import AppLockScreen from '../screens/profile/AppLockScreen';
import ManageListsScreen from '../screens/profile/ManageListsScreen';
import BackupScreen from '../screens/profile/BackupScreen';
import AboutScreen from '../screens/profile/AboutScreen';
import { useThemeMode } from '../theme/ThemeProvider';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { profile, loading, error, retryInit } = useApp();
  const { theme: appTheme, isDark } = useThemeMode();
  const c = appTheme.colors;
  const navTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: c.primary,
        background: c.background,
        card: c.surface,
        text: c.onSurface,
        border: c.divider,
        notification: c.error,
      },
    };
  }, [isDark, c]);

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background, paddingHorizontal: 32 }}>
        <Text variant="headlineSmall" style={{ fontWeight: '700', color: c.onSurface, marginBottom: 8, textAlign: 'center' }}>
          Couldn&apos;t load your data
        </Text>
        <Text variant="bodyMedium" style={{ color: c.textMuted, textAlign: 'center', marginBottom: 24 }}>
          {error.message}
        </Text>
        <Button mode="contained" onPress={retryInit} contentStyle={{ height: 44 }}>
          Try again
        </Button>
      </View>
    );
  }

  if (loading) {
    return <LoadingView label="Loading your data…" style={{ backgroundColor: c.background }} />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!profile ? (
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="ContactForm" component={ContactFormScreen} />
            <Stack.Screen name="ContactDetail" component={ContactDetailScreen} />
            <Stack.Screen name="ImportContacts" component={ImportContactsScreen} />
            <Stack.Screen name="LocationForm" component={LocationFormScreen} />
            <Stack.Screen name="LocationDetail" component={LocationDetailScreen} />
            <Stack.Screen name="ManageMasters" component={ManageMastersScreen} />
            <Stack.Screen name="MeetingForm" component={MeetingFormScreen} />
            <Stack.Screen name="MeetingDetail" component={MeetingDetailScreen} />
            <Stack.Screen name="LegalDoc" component={LegalDocScreen} />
            <Stack.Screen name="Licenses" component={LicensesScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="Appearance" component={AppearanceScreen} />
            <Stack.Screen name="AppLock" component={AppLockScreen} />
            <Stack.Screen name="ManageLists" component={ManageListsScreen} />
            <Stack.Screen name="Backup" component={BackupScreen} />
            <Stack.Screen name="About" component={AboutScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
