import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_LOCK_KEY = 'appLockEnabled';

export const getAppLockEnabled = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem(APP_LOCK_KEY);
  // Security-first default: locked until the user turns it off.
  return value === null ? true : value === 'true';
};

export const setAppLockEnabled = async (enabled: boolean): Promise<void> => {
  await AsyncStorage.setItem(APP_LOCK_KEY, enabled ? 'true' : 'false');
};

export const isAppLockAvailable = async (): Promise<boolean> => {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  return level !== LocalAuthentication.SecurityLevel.NONE;
};

export const authenticate = async (): Promise<boolean> => {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock MeetTrack',
    disableDeviceFallback: false,
  });
  return result.success;
};
