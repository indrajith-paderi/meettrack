import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, StyleSheet, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import { PaperProvider } from 'react-native-paper';
import { AppColors, AppTheme, darkTheme, lightTheme } from './theme';

export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'meettrack.themeMode';

/** The phone's own scheme at launch, before any in-app override, which is what the native
 * splash screen was drawn with. */
export const launchColorScheme = Appearance.getColorScheme();

interface ThemeModeValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
  theme: AppTheme;
}

const ThemeModeContext = createContext<ThemeModeValue>({
  mode: 'system',
  setMode: () => {},
  isDark: false,
  theme: lightTheme,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system');
  const scheme = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'light' || stored === 'dark') setModeState(stored);
      })
      .catch(() => {});
  }, []);

  // Push the choice down to the OS level too, so native pieces (date/time picker dialogs,
  // alerts, keyboards) match the app instead of following the phone's setting.
  useEffect(() => {
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }, [mode]);

  const isDark = mode === 'system' ? scheme === 'dark' : mode === 'dark';
  const theme = isDark ? darkTheme : lightTheme;

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => {});
  }, [theme]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(() => ({ mode, setMode, isDark, theme }), [mode, setMode, isDark, theme]);

  return (
    <ThemeModeContext.Provider value={value}>
      <PaperProvider theme={theme}>{children}</PaperProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeModeContext);
}

export function useAppTheme(): AppTheme {
  return useContext(ThemeModeContext).theme;
}

export function useColors(): AppColors {
  return useContext(ThemeModeContext).theme.colors;
}

type NamedStyles = Parameters<typeof StyleSheet.create>[0];

/**
 * Theme-aware replacement for a module-level `StyleSheet.create`. The factory runs once per
 * theme (two at most) and is cached, so re-renders cost nothing extra.
 *
 *   const useStyles = makeStyles((c) => ({ container: { backgroundColor: c.background } }));
 *   // in the component:
 *   const styles = useStyles();
 */
export function makeStyles<S extends NamedStyles>(factory: (c: AppColors, isDark: boolean) => S) {
  const cache = new Map<AppTheme, Readonly<S>>();
  return function useStyles(): Readonly<S> {
    const theme = useAppTheme();
    let styles = cache.get(theme);
    if (!styles) {
      styles = StyleSheet.create(factory(theme.colors, theme.dark));
      cache.set(theme, styles);
    }
    return styles;
  };
}
