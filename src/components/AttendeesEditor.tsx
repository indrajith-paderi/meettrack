import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Chip, TextInput, IconButton, Portal, Modal, List, Searchbar } from 'react-native-paper';
import { Attendee, Contact } from '../models/types';
import { listContacts } from '../db/repositories/contacts';

interface Props {
  attendees: Attendee[];
  onChange: (attendees: Attendee[]) => void;
}

export default function AttendeesEditor({ attendees, onChange }: Props) {
  const [draft, setDraft] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Contact[]>([]);

  useEffect(() => {
    if (pickerVisible) listContacts(query).then(setResults);
  }, [pickerVisible, query]);

  const addFreeText = () => {
    const name = draft.trim();
    if (!name) return;
    onChange([...attendees, { contactId: null, name }]);
    setDraft('');
  };

  const addFromContact = (c: Contact) => {
    onChange([...attendees, { contactId: c.id, name: c.name || 'Unnamed' }]);
    setPickerVisible(false);
  };

  const remove = (index: number) => onChange(attendees.filter((_, i) => i !== index));

  return (
    <View>
      <View style={styles.row}>
        <TextInput
          mode="outlined"
          dense
          placeholder="Add attendee name"
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addFreeText}
          style={styles.input}
        />
        <IconButton icon="plus" mode="contained-tonal" onPress={addFreeText} />
        <IconButton icon="account-search-outline" mode="contained-tonal" onPress={() => setPickerVisible(true)} />
      </View>
      <View style={styles.chips}>
        {attendees.map((a, i) => (
          <Chip key={`${a.name}-${i}`} onClose={() => remove(i)} style={styles.chip} compact icon={a.contactId ? 'account-check' : undefined}>
            {a.name}
          </Chip>
        ))}
      </View>
      <Portal>
        <Modal visible={pickerVisible} onDismiss={() => setPickerVisible(false)} contentContainerStyle={styles.modal}>
          <Searchbar placeholder="Search contacts" value={query} onChangeText={setQuery} style={styles.search} />
          {results.map((c) => (
            <List.Item key={c.id} title={c.name || 'Unnamed'} onPress={() => addFromContact(c)} />
          ))}
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { marginRight: 4, marginBottom: 4 },
  modal: { backgroundColor: '#fff', margin: 20, borderRadius: 16, padding: 16, maxHeight: '70%' },
  search: { marginBottom: 8 },
});
