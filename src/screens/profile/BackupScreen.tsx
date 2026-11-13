import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { SettingsGroup, SettingsNote, SettingsPage, SettingsRow } from '../../components/Settings';
import Spinner from '../../components/Spinner';
import { useApp } from '../../context/AppContext';
import { pickAndRestoreBackup, shareBackupFile } from '../../services/backup';

export default function BackupScreen() {
  const { refreshProfile } = useApp();
  const [busy, setBusy] = useState<'export' | 'restore' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const exportBackup = async () => {
    setBusy('export');
    try {
      await shareBackupFile();
    } catch {
      setMessage('Could not create the backup file');
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setBusy('restore');
    try {
      const result = await pickAndRestoreBackup();
      if (result.status === 'restored') {
        await refreshProfile();
        setMessage('Backup restored');
      } else if (result.status === 'error') {
        setMessage(result.message ?? 'Restore failed. Please try again.');
      }
    } catch (e: any) {
      setMessage(e?.message ?? 'Restore failed. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  const confirmRestore = () =>
    Alert.alert(
      'Restore from backup?',
      'Everything currently in MeetTrack will be replaced by the contents of the backup file. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Choose file', style: 'destructive', onPress: restore },
      ],
    );

  return (
    <SettingsPage
      title="Backup & restore"
      footer={
        <Snackbar visible={!!message} onDismiss={() => setMessage(null)} duration={2500}>
          {message}
        </Snackbar>
      }
    >
      <SettingsGroup>
        <SettingsRow
          icon="export-variant"
          tone="primary"
          title="Export backup"
          description="Save everything to one file"
          onPress={exportBackup}
          disabled={!!busy}
          right={busy === 'export' ? <Spinner size={20} /> : undefined}
        />
        <SettingsRow
          icon="backup-restore"
          tone="error"
          title="Restore from file"
          description="Replaces all current data"
          onPress={confirmRestore}
          disabled={!!busy}
          right={busy === 'restore' ? <Spinner size={20} /> : undefined}
        />
      </SettingsGroup>
      <SettingsNote>
        The backup includes your profile, contacts, locations, meetings and notes. Keep it somewhere safe: it is how you
        move MeetTrack to a new phone.
      </SettingsNote>
    </SettingsPage>
  );
}
