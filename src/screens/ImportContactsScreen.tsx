import React, { useEffect, useMemo, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, FlatList, Linking } from 'react-native';
import {
  Appbar,
  Searchbar,
  List,
  Checkbox,
  Button,
  Text,
  Snackbar,
} from 'react-native-paper';
import { LoadingView, spinnerIcon } from '../components/Spinner';
import { Contact, ContactField, getPermissionsAsync, requestPermissionsAsync } from 'expo-contacts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createContact, getImportedPhoneContactIds, listContacts } from '../db/repositories/contacts';
import { syncImportedContacts } from '../services/phoneContactSync';
import { isValidPhoneNumber } from '../utils/phone';
import EmptyState from '../components/EmptyState';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'ImportContacts'>;

interface PhoneContactRow {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  alreadyImported: boolean;
}

const FIELDS = [ContactField.GIVEN_NAME, ContactField.FAMILY_NAME, ContactField.PHONES, ContactField.EMAILS] as const;

export default function ImportContactsScreen({ navigation }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [rows, setRows] = useState<PhoneContactRow[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [importing, setImporting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      let perm = await getPermissionsAsync();
      if (!perm.granted) perm = await requestPermissionsAsync();
      if (!perm.granted) {
        setPermissionDenied(true);
        setLoading(false);
        return;
      }
      const [details, imported] = await Promise.all([
        Contact.getAllDetails(FIELDS),
        getImportedPhoneContactIds(),
      ]);
      const mapped: PhoneContactRow[] = details
        .map((d) => {
          const name = [d.givenName, d.familyName].filter(Boolean).join(' ').trim();
          return {
            id: d.id,
            name: name || 'Unnamed',
            phone: d.phones?.[0]?.number ?? null,
            email: d.emails?.[0]?.address ?? null,
            alreadyImported: imported.has(d.id),
          };
        })
        // A phone number is required for this app's contacts, so phone contacts
        // with no number, or an obviously-invalid one, aren't offered for import.
        .filter((r) => r.phone && isValidPhoneNumber(r.phone));
      mapped.sort((a, b) => a.name.localeCompare(b.name));
      setRows(mapped);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) => r.name.toLowerCase().includes(q) || (r.phone ?? '').includes(q));
  }, [rows, query]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectVisible = () => {
    const importable = filtered.filter((r) => !r.alreadyImported);
    const allSelected = importable.length > 0 && importable.every((r) => selected.has(r.id));
    setSelected((prev) => {
      const next = new Set(prev);
      importable.forEach((r) => (allSelected ? next.delete(r.id) : next.add(r.id)));
      return next;
    });
  };

  const importSelected = async () => {
    const toImport = rows.filter((r) => selected.has(r.id));
    if (toImport.length === 0) return;
    setImporting(true);
    try {
      for (const r of toImport) {
        await createContact({ name: r.name, phone1: r.phone, email: r.email, phoneContactId: r.id });
      }
      setSnackbar(`Imported ${toImport.length} contact${toImport.length === 1 ? '' : 's'}`);
      setSelected(new Set());
      const imported = await getImportedPhoneContactIds();
      setRows((prev) => prev.map((r) => ({ ...r, alreadyImported: imported.has(r.id) })));
    } finally {
      setImporting(false);
    }
  };

  /** Pulls the latest name/phone/email from the phone into contacts already imported.
   * Imported contacts never auto-sync on their own, this is the only way edits made on
   * the phone after importing make their way into MeetTrack. */
  const syncChanges = async () => {
    setSyncing(true);
    try {
      const all = await listContacts();
      const linked = all.filter((c) => c.phoneContactId);
      const { updated, unlinked } = await syncImportedContacts(linked);
      if (updated === 0 && unlinked === 0) {
        setSnackbar('Already up to date');
      } else {
        const parts: string[] = [];
        if (updated > 0) parts.push(`${updated} updated`);
        if (unlinked > 0) parts.push(`${unlinked} unlinked (deleted on phone)`);
        setSnackbar(parts.join(', '));
      }
    } finally {
      setSyncing(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Import from contacts" />
        {!loading && !permissionDenied ? (
          <Appbar.Action icon="sync" disabled={syncing} onPress={syncChanges} />
        ) : null}
        {rows.length > 0 ? <Appbar.Action icon="checkbox-multiple-outline" onPress={toggleSelectVisible} /> : null}
      </AppHeader>

      {loading ? (
        <LoadingView label="Reading your phone contacts…" />
      ) : permissionDenied ? (
        <View style={styles.center}>
          <EmptyState
            icon="account-off-outline"
            title="Contacts permission needed"
            subtitle="Allow access to your phone contacts to import them."
          />
          <Button mode="contained" onPress={() => Linking.openSettings()} style={styles.settingsBtn}>
            Open settings
          </Button>
        </View>
      ) : (
        <>
          <Searchbar placeholder="Search phone contacts..." value={query} onChangeText={setQuery} style={styles.search} elevation={0} />
          <Text variant="bodySmall" style={styles.hint}>
            Imported contacts are a snapshot, editing them here never changes your phone. Tap{' '}
            <Text style={styles.hintIcon}>⟳</Text> to pull in new edits from the phone.
          </Text>
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<EmptyState icon="account-search-outline" title="No matching contacts" />}
            renderItem={({ item }) => (
              <List.Item
                title={item.name}
                description={item.alreadyImported ? 'Already imported' : (item.phone ?? item.email ?? undefined)}
                titleNumberOfLines={1}
                descriptionNumberOfLines={1}
                disabled={item.alreadyImported}
                onPress={() => toggle(item.id)}
                left={() => (
                  <Checkbox
                    status={item.alreadyImported ? 'indeterminate' : selected.has(item.id) ? 'checked' : 'unchecked'}
                    disabled={item.alreadyImported}
                    onPress={() => toggle(item.id)}
                  />
                )}
              />
            )}
          />
          {selected.size > 0 ? (
            <View style={[styles.footer, { bottom: 16 + insets.bottom }]}>
              <Button
                mode="contained"
                onPress={importSelected}
                disabled={importing}
                icon={importing ? spinnerIcon : undefined}
                contentStyle={{ height: 48 }}
                style={styles.importBtn}
              >
                {importing ? 'Importing…' : `Import ${selected.size} selected`}
              </Button>
            </View>
          ) : null}
        </>
      )}

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar(null)} duration={2500}>
        {snackbar}
      </Snackbar>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  settingsBtn: { marginTop: 8, borderRadius: 12 },
  search: { marginHorizontal: 16, marginVertical: 10, borderRadius: 16, backgroundColor: c.chipBg },
  hint: { marginHorizontal: 16, marginBottom: 8, color: c.textFaint },
  hintIcon: { color: c.primary, fontWeight: '700' },
  list: { paddingBottom: 96 },
  footer: { position: 'absolute', left: 16, right: 16, bottom: 16 },
  importBtn: { borderRadius: 12 },
}));
