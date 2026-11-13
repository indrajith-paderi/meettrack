import React, { useEffect, useState } from 'react';
import { Switch } from 'react-native-paper';
import { SettingsGroup, SettingsNote, SettingsPage, SettingsRow } from '../../components/Settings';
import { authenticate, getAppLockEnabled, isAppLockAvailable, setAppLockEnabled } from '../../services/appLock';
import { useColors } from '../../theme/ThemeProvider';

export default function AppLockScreen() {
  const c = useColors();
  const [enabled, setEnabled] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    Promise.all([getAppLockEnabled(), isAppLockAvailable()]).then(([on, avail]) => {
      setEnabled(on);
      setAvailable(avail);
    });
  }, []);

  const toggle = async (next: boolean) => {
    // Require auth to turn protection off, so someone else with the phone unlocked can't disable it.
    if (!next && !(await authenticate())) return;
    await setAppLockEnabled(next);
    setEnabled(next);
  };

  return (
    <SettingsPage title="App Lock">
      <SettingsGroup>
        <SettingsRow
          icon="lock-outline"
          tone="success"
          title="Require unlock"
          description="Fingerprint, face or device PIN"
          disabled={!available}
          right={<Switch value={enabled && available} disabled={!available} onValueChange={toggle} color={c.success} />}
        />
      </SettingsGroup>
      <SettingsNote>
        {available
          ? 'When on, MeetTrack asks you to unlock every time it opens.'
          : 'Set up a fingerprint, face unlock or screen lock on your device to use App Lock.'}
      </SettingsNote>
    </SettingsPage>
  );
}
