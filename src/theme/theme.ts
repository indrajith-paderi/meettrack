import { MD3LightTheme } from 'react-native-paper';

// A fully specified palette. Paper derives chip/segmented-button/FAB/snackbar
// colors from these tokens, leaving any of them on the MD3 default pulls in
// its baseline purple/pink palette, which is what was bleeding through before.
export const theme = {
  ...MD3LightTheme,
  roundness: 14,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2F5DE3',
    onPrimary: '#FFFFFF',
    primaryContainer: '#E1E8FC',
    onPrimaryContainer: '#102A6B',

    secondary: '#0E8F75',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#D4F1EA',
    onSecondaryContainer: '#063A30',

    tertiary: '#DB8A33',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#FBE5CA',
    onTertiaryContainer: '#5A3400',

    error: '#DC3545',
    onError: '#FFFFFF',
    errorContainer: '#FBE2E2',
    onErrorContainer: '#5F1414',

    background: '#F7F8FC',
    onBackground: '#1C1E26',
    surface: '#FFFFFF',
    onSurface: '#1C1E26',
    surfaceVariant: '#E9EBF3',
    onSurfaceVariant: '#4A4D5A',

    outline: '#C6CAD6',
    outlineVariant: '#DBDEE8',
    inverseSurface: '#2F313B',
    inverseOnSurface: '#F1F2F7',
    inversePrimary: '#AEC2FF',
    backdrop: 'rgba(23, 26, 38, 0.45)',

    elevation: {
      level0: 'transparent',
      level1: '#F2F4FD',
      level2: '#EBEEFC',
      level3: '#E4E9FB',
      level4: '#E2E7FA',
      level5: '#DCE2F9',
    },
  },
};

export const statusColors: Record<string, string> = {
  scheduled: '#2F5DE3',
  closed: '#0E8F75',
  rescheduled: '#DB8A33',
  followup: '#6457C6',
};

export const neutral = {
  textMuted: '#6B7280',
  textFaint: '#9AA3B5',
  divider: '#E9EBF3',
  chipBg: '#EEF1FB',
};
