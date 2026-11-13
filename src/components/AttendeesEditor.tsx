import React, { useEffect, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Chip, TextInput, IconButton, Portal, Modal, List, Searchbar, Avatar, Text } from 'react-native-paper';
import { Attendee, Contact } from '../models/types';
import { listContacts } from '../db/repositories/contacts';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import EmptyState from './EmptyState';
import { makeStyles } from '../theme/ThemeProvider';

interface Props {
  attendees: Attendee[];
  onChange: (attendees: Attendee[]) => void;
}

export default function AttendeesEditor({ attendees, onChange }: Props) {
  const styles = useStyles();
  const [draft, setDraft] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const [results, setResults] = useState<Contact[]>([]);

  useEffect(() => {
    if (pickerVisible) listContacts({ search: debouncedQuery }).then(setResults);
  }, [pickerVisible, debouncedQuery]);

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
      <Text variant="bodySmall" style={styles.hint}>
        Pick from your contacts, or just type a name, no need to save them as a contact first.
      </Text>
      <View style={styles.row}>
        <TextInput
          mode="outlined"
          dense
          placeholder="Type a name and add"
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
          <Chip
            key={`${a.name}-${i}`}
            onClose={() => remove(i)}
            style={[styles.chip, !a.contactId && styles.chipGuest]}
            compact
            icon={a.contactId ? 'account-check' : 'account-question-outline'}
          >
            {a.name}
            {a.contactId ? '' : ' (not in contacts)'}
          </Chip>
        ))}
      </View>
      <Portal>
        <Modal visible={pickerVisible} onDismiss={() => setPickerVisible(false)} contentContainerStyle={styles.modal}>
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
                  titleNumberOfLines={1}
                  left={() => <Avatar.Text size={36} label={(c.name || '?').charAt(0).toUpperCase()} style={styles.rowAvatar} />}
                  onPress={() => addFromContact(c)}
                />
              ))
            )}
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  hint: { color: c.textFaint, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { marginRight: 4, marginBottom: 4, backgroundColor: c.chipBg },
  chipGuest: { backgroundColor: c.warningContainer },
  modal: { backgroundColor: c.card, marginHorizontal: 20, borderRadius: 20, padding: 16, maxHeight: '70%', overflow: 'hidden' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: c.outlineVariant, alignSelf: 'center', marginBottom: 12 },
  search: { marginBottom: 8, elevation: 0, backgroundColor: c.subtleFill },
  resultsScroll: { flexGrow: 0 },
  rowAvatar: { backgroundColor: c.primary, marginLeft: 4 },
}));
