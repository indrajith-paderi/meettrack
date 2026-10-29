import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Portal, Modal, List, Searchbar, Avatar } from 'react-native-paper';
import { Contact } from '../models/types';
import { listContacts, getContact } from '../db/repositories/contacts';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import PickerField from './PickerField';
import EmptyState from './EmptyState';

interface Props {
  label: string;
  contactId: string | null;
  onChange: (contactId: string | null) => void;
}

export default function ContactPickerField({ label, contactId, onChange }: Props) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const [results, setResults] = useState<Contact[]>([]);
  const [selected, setSelected] = useState<Contact | null>(null);

  useEffect(() => {
    if (contactId) getContact(contactId).then(setSelected);
    else setSelected(null);
  }, [contactId]);

  useEffect(() => {
    if (visible) listContacts(debouncedQuery).then(setResults);
  }, [visible, debouncedQuery]);

  return (
    <View>
      <PickerField
        label={label}
        icon="account-outline"
        placeholder="Not linked"
        valueLabel={selected?.name ?? null}
        initial={selected?.name ?? null}
        onPress={() => setVisible(true)}
        onClear={selected ? () => onChange(null) : undefined}
      />
      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <View style={styles.handle} />
          <Searchbar placeholder="Search contacts" value={query} onChangeText={setQuery} style={styles.search} />
          <ScrollView style={styles.resultsScroll} keyboardShouldPersistTaps="handled">
            {results.length === 0 ? (
              <EmptyState icon="account-search-outline" title="No contacts found" />
            ) : (
              results.map((c) => (
                <List.Item
                  key={c.id}
                  title={c.name || 'Unnamed'}
                  description={c.place ?? undefined}
                  titleNumberOfLines={1}
                  descriptionNumberOfLines={1}
                  left={() => <Avatar.Text size={36} label={(c.name || '?').charAt(0).toUpperCase()} style={styles.rowAvatar} />}
                  right={c.id === contactId ? () => <List.Icon icon="check" color="#2F5DE3" /> : undefined}
                  onPress={() => {
                    onChange(c.id);
                    setVisible(false);
                  }}
                />
              ))
            )}
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  modal: { backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 20, padding: 16, maxHeight: '70%', overflow: 'hidden' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#DBDEE8', alignSelf: 'center', marginBottom: 12 },
  search: { marginBottom: 8, elevation: 0, backgroundColor: '#F2F4FD' },
  resultsScroll: { flexGrow: 0 },
  rowAvatar: { backgroundColor: '#2F5DE3', marginLeft: 4 },
});
