import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Portal, Modal, List, Searchbar } from 'react-native-paper';
import dayjs from 'dayjs';
import { EventItem } from '../models/types';
import { listEvents, getEvent } from '../db/repositories/events';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import PickerField from './PickerField';
import EmptyState from './EmptyState';

interface Props {
  label: string;
  eventId: string | null;
  onChange: (eventId: string | null) => void;
}

export default function EventPickerField({ label, eventId, onChange }: Props) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const [results, setResults] = useState<EventItem[]>([]);
  const [selected, setSelected] = useState<EventItem | null>(null);

  useEffect(() => {
    if (eventId) getEvent(eventId).then(setSelected);
    else setSelected(null);
  }, [eventId]);

  useEffect(() => {
    if (visible) listEvents(debouncedQuery).then(setResults);
  }, [visible, debouncedQuery]);

  return (
    <View>
      <PickerField
        label={label}
        icon="calendar-blank-outline"
        placeholder="Not linked"
        valueLabel={selected?.title ?? null}
        onPress={() => setVisible(true)}
        onClear={selected ? () => onChange(null) : undefined}
      />
      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <View style={styles.handle} />
          <Searchbar placeholder="Search events" value={query} onChangeText={setQuery} style={styles.search} />
          <ScrollView style={styles.resultsScroll} keyboardShouldPersistTaps="handled">
            {results.length === 0 ? (
              <EmptyState icon="calendar-search" title="No events found" />
            ) : (
              results.map((e) => (
                <List.Item
                  key={e.id}
                  title={e.title || 'Untitled event'}
                  description={e.date ? dayjs(e.date).format('DD MMM YYYY') : undefined}
                  titleNumberOfLines={1}
                  descriptionNumberOfLines={1}
                  left={() => <List.Icon icon="calendar-blank-outline" />}
                  right={e.id === eventId ? () => <List.Icon icon="check" color="#2F5DE3" /> : undefined}
                  onPress={() => {
                    onChange(e.id);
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
});
