import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text, Portal, Modal, List, Searchbar } from 'react-native-paper';
import { Contact } from '../models/types';
import { listContacts, getContact } from '../db/repositories/contacts';

interface Props {
  label: string;
  contactId: string | null;
  onChange: (contactId: string | null) => void;
}

export default function ContactPickerField({ label, contactId, onChange }: Props) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Contact[]>([]);
  const [selected, setSelected] = useState<Contact | null>(null);

  useEffect(() => {
    if (contactId) getContact(contactId).then(setSelected);
    else setSelected(null);
  }, [contactId]);

  useEffect(() => {
    if (visible) listContacts(query).then(setResults);
  }, [visible, query]);

  return (
    <View style={styles.row}>
      <Text variant="bodyMedium" style={styles.label}>
        {label}
      </Text>
      <View style={styles.actions}>
        <Button mode="outlined" compact onPress={() => setVisible(true)}>
          {selected?.name || 'Not linked'}
        </Button>
        {selected ? (
          <Button compact mode="text" onPress={() => onChange(null)}>
            Clear
          </Button>
        ) : null}
      </View>
      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <Searchbar placeholder="Search contacts" value={query} onChangeText={setQuery} style={styles.search} />
          {results.map((c) => (
            <List.Item
              key={c.id}
              title={c.name || 'Unnamed'}
              description={c.place ?? undefined}
              onPress={() => {
                onChange(c.id);
                setVisible(false);
              }}
            />
          ))}
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 14 },
  label: { marginBottom: 6, color: '#6B7280' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modal: { backgroundColor: '#fff', margin: 20, borderRadius: 16, padding: 16, maxHeight: '70%' },
  search: { marginBottom: 8 },
});
