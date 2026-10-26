import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2F5DE3',
    secondary: '#00B894',
    tertiary: '#FF8A5B',
    background: '#F7F8FC',
    surface: '#FFFFFF',
    error: '#E64848',
  },
};

export const statusColors: Record<string, string> = {
  scheduled: '#2F5DE3',
  closed: '#00B894',
  rescheduled: '#FF8A5B',
  followup: '#9B59B6',
};
