import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SettingsGroup, SettingsNote, SettingsPage, SettingsRow } from '../../components/Settings';
import { ThemeMode, useColors, useThemeMode } from '../../theme/ThemeProvider';

const OPTIONS: { mode: ThemeMode; title: string; description: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
  { mode: 'system', title: 'System', description: 'Match your phone’s setting', icon: 'theme-light-dark' },
  { mode: 'light', title: 'Light', description: 'Always use the light theme', icon: 'white-balance-sunny' },
  { mode: 'dark', title: 'Dark', description: 'Always use the dark theme', icon: 'weather-night' },
];

export default function AppearanceScreen() {
  const { mode, setMode } = useThemeMode();
  const c = useColors();
  return (
    <SettingsPage title="Appearance">
      <SettingsGroup title="Theme">
        {OPTIONS.map((o) => (
          <SettingsRow
            key={o.mode}
            icon={o.icon}
            tone="followUp"
            title={o.title}
            description={o.description}
            onPress={() => setMode(o.mode)}
            right={
              <MaterialCommunityIcons
                name={mode === o.mode ? 'radiobox-marked' : 'radiobox-blank'}
                size={22}
                color={mode === o.mode ? c.primary : c.textFaint}
              />
            }
          />
        ))}
      </SettingsGroup>
      <SettingsNote>With System selected, MeetTrack switches automatically when your phone changes between light and dark.</SettingsNote>
    </SettingsPage>
  );
}
