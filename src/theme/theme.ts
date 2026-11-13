import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import type { MeetingStatus } from '../models/types';

// Both palettes are fully specified. Paper derives chip/segmented-button/FAB/snackbar
// colors from these tokens, and leaving any of them on the MD3 default pulls in its
// baseline purple/pink palette.

const lightColors = {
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
  surfaceDisabled: 'rgba(28, 30, 38, 0.12)',
  onSurfaceDisabled: 'rgba(28, 30, 38, 0.38)',

  outline: '#C6CAD6',
  outlineVariant: '#DBDEE8',
  inverseSurface: '#2F313B',
  inverseOnSurface: '#F1F2F7',
  inversePrimary: '#AEC2FF',
  shadow: '#000000',
  scrim: '#000000',
  backdrop: 'rgba(23, 26, 38, 0.45)',

  elevation: {
    level0: 'transparent',
    level1: '#F2F4FD',
    level2: '#EBEEFC',
    level3: '#E4E9FB',
    level4: '#E2E7FA',
    level5: '#DCE2F9',
  },

  // App-specific tokens
  textStrong: '#374151',
  textMuted: '#6B7280',
  textFaint: '#9AA3B5',
  iconFaint: '#C3C9DC',
  divider: '#E9EBF3',
  chipBg: '#EEF1FB',
  card: '#FFFFFF',
  cardBorder: 'transparent',
  inputOutline: '#DBDEE8',
  subtleFill: '#F2F4FD',
  skeletonBase: '#E4E8F2',
  skeletonHighlight: '#F5F6FB',
  heroText: '#FFFFFF',
  heroSubText: '#D7E0FC',
  success: '#0E8F75',
  successContainer: '#D4F1EA',
  onSuccessContainer: '#063A30',
  warning: '#DB8A33',
  warningContainer: '#FBE5CA',
  onWarningContainer: '#5A3400',
  followUp: '#6457C6',
  followUpContainer: '#E7E4FA',
  haloOuter: '#EEF2FD',
  haloInner: '#E1E8FC',
};

export type AppColors = typeof lightColors;

const darkColors: AppColors = {
  ...MD3DarkTheme.colors,
  primary: '#8DAAFF',
  onPrimary: '#0B1A4A',
  primaryContainer: '#1F3270',
  onPrimaryContainer: '#DCE4FF',

  secondary: '#54C9A5',
  onSecondary: '#04281F',
  secondaryContainer: '#0F3B32',
  onSecondaryContainer: '#BFEFE0',

  tertiary: '#F2B766',
  onTertiary: '#3A2400',
  tertiaryContainer: '#4A3415',
  onTertiaryContainer: '#FBE5CA',

  error: '#FF727C',
  onError: '#4A0A10',
  errorContainer: '#4D1F24',
  onErrorContainer: '#FFD9DC',

  background: '#101522',
  onBackground: '#F1F3F9',
  surface: '#1C2333',
  onSurface: '#F1F3F9',
  surfaceVariant: '#262E40',
  onSurfaceVariant: '#AAB3C3',
  surfaceDisabled: 'rgba(241, 243, 249, 0.12)',
  onSurfaceDisabled: 'rgba(241, 243, 249, 0.38)',

  outline: '#56627A',
  outlineVariant: '#323D52',
  inverseSurface: '#E4E7F0',
  inverseOnSurface: '#1C2333',
  inversePrimary: '#2F5DE3',
  shadow: '#000000',
  scrim: '#000000',
  backdrop: 'rgba(0, 0, 0, 0.6)',

  elevation: {
    level0: 'transparent',
    level1: '#1C2333',
    level2: '#202839',
    level3: '#242D40',
    level4: '#262F43',
    level5: '#293348',
  },

  textStrong: '#D5DAE5',
  textMuted: '#8A93A6',
  textFaint: '#6B7488',
  iconFaint: '#465066',
  divider: '#2A3346',
  chipBg: '#232B3D',
  card: '#1C2333',
  cardBorder: '#2A3346',
  inputOutline: '#56627A',
  subtleFill: '#232B3D',
  skeletonBase: '#222A3B',
  skeletonHighlight: '#2B3448',
  heroText: '#0B1A4A',
  heroSubText: '#1F3270',
  success: '#54C9A5',
  successContainer: '#0F3B32',
  onSuccessContainer: '#BFEFE0',
  warning: '#F2B766',
  warningContainer: '#4A3415',
  onWarningContainer: '#FBE5CA',
  followUp: '#A99AF5',
  followUpContainer: '#2E2860',
  haloOuter: '#151C2E',
  haloInner: '#1A2440',
};

export const lightTheme = { ...MD3LightTheme, roundness: 14, colors: lightColors };
export const darkTheme = { ...MD3DarkTheme, roundness: 14, colors: darkColors };

export type AppTheme = typeof lightTheme;

export function statusColor(c: AppColors, status: MeetingStatus): string {
  switch (status) {
    case 'closed':
      return c.success;
    case 'rescheduled':
      return c.warning;
    case 'followup':
      return c.followUp;
    default:
      return c.primary;
  }
}

export function statusContainer(c: AppColors, status: MeetingStatus): string {
  switch (status) {
    case 'closed':
      return c.successContainer;
    case 'rescheduled':
      return c.warningContainer;
    case 'followup':
      return c.followUpContainer;
    default:
      return c.primaryContainer;
  }
}
