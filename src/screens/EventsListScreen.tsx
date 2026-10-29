import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, StyleSheet, FlatList } from 'react-native';
import { Appbar, Searchbar, List, FAB } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { EventItem } from '../models/types';
import { listEvents } from '../db/repositories/events';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import EmptyState from '../components/EmptyState';

export default function EventsListScreen({ navigation }: any) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const [events, setEvents] = useState<EventItem[]>([]);

  const load = useCallback(async (q?: string) => {
    setEvents(await listEvents(q));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(debouncedQuery);
    }, [load, debouncedQuery]),
  );

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Events" />
      </AppHeader>
      <Searchbar
        placeholder="Search events..."
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        elevation={0}
      />
      <FlatList
        data={events}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="calendar-blank-outline" title="No events yet" subtitle="Tap + to create your first event" />
        }
        renderItem={({ item }) => (
          <List.Item
            title={item.title || 'Untitled event'}
            description={[item.date ? dayjs(item.date).format('DD MMM YYYY') : null, item.location]
              .filter(Boolean)
              .join(' · ')}
            titleNumberOfLines={1}
            descriptionNumberOfLines={1}
            left={() => <List.Icon icon="calendar-outline" />}
            onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
            style={styles.item}
          />
        )}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('EventForm', {})} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  search: { marginHorizontal: 16, marginVertical: 10, borderRadius: 16, backgroundColor: '#EEF1FB' },
  list: { paddingBottom: 96 },
  item: { backgroundColor: '#fff', marginHorizontal: 12, marginVertical: 4, borderRadius: 14 },
  fab: { position: 'absolute', right: 20, bottom: 24, backgroundColor: '#2F5DE3' },
});
