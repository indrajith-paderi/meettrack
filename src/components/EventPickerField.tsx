import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text, Portal, Modal, List, Searchbar } from 'react-native-paper';
import dayjs from 'dayjs';
import { EventItem } from '../models/types';
import { listEvents, getEvent } from '../db/repositories/events';

interface Props {
  label: string;
  eventId: string | null;
  onChange: (eventId: string | null) => void;
}

export default function EventPickerField({ label, eventId, onChange }: Props) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EventItem[]>([]);
  const [selected, setSelected] = useState<EventItem | null>(null);

  useEffect(() => {
    if (eventId) getEvent(eventId).then(setSelected);
    else setSelected(null);
  }, [eventId]);

  useEffect(() => {
    if (visible) listEvents(query).then(setResults);
  }, [visible, query]);

  return (
    <View style={styles.row}>
      <Text variant="bodyMedium" style={styles.label}>
        {label}
      </Text>
      <View style={styles.actions}>
        <Button mode="outlined" compact onPress={() => setVisible(true)}>
          {selected?.title || 'Not linked'}
        </Button>
        {selected ? (
          <Button compact mode="text" onPress={() => onChange(null)}>
            Clear
          </Button>
        ) : null}
      </View>
      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <Searchbar placeholder="Search events" value={query} onChangeText={setQuery} style={styles.search} />
          {results.map((e) => (
            <List.Item
              key={e.id}
              title={e.title || 'Untitled event'}
              description={e.date ? dayjs(e.date).format('DD MMM YYYY') : undefined}
              onPress={() => {
                onChange(e.id);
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
