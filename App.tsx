import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import AppLockGate from './src/components/AppLockGate';
import LaunchIntro from './src/components/LaunchIntro';
import RootNavigator from './src/navigation/RootNavigator';
import { ThemeProvider, useThemeMode } from './src/theme/ThemeProvider';

function SystemBars() {
  const { isDark } = useThemeMode();
  // 'auto' would follow the phone's setting, not an in-app override, so set it explicitly.
  const style = isDark ? 'light' : 'dark';
  return (
    <>
      <StatusBar style={style} />
      <NavigationBar style={style} />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppProvider>
            <AppLockGate>
              <RootNavigator />
            </AppLockGate>
            <LaunchIntro />
            <SystemBars />
          </AppProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
