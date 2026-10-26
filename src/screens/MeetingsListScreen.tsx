import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, ScrollView } from 'react-native';
import { Appbar, List, FAB, Chip } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { Meeting, MeetingStatus } from '../models/types';
import { listMeetings } from '../db/repositories/meetings';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const FILTERS: Array<{ label: string; value: MeetingStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Closed', value: 'closed' },
  { label: 'Rescheduled', value: 'rescheduled' },
  { label: 'Follow-up', value: 'followup' },
];

export default function MeetingsListScreen({ navigation }: any) {
  const [filter, setFilter] = useState<MeetingStatus | 'all'>('all');
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  const load = useCallback(async (f: MeetingStatus | 'all') => {
    const data = await listMeetings(f === 'all' ? undefined : { status: f });
    setMeetings(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(filter);
    }, [load, filter]),
  );

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.Content title="Meetings" />
      </Appbar.Header>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {FILTERS.map((f) => (
          <Chip
            key={f.value}
            selected={filter === f.value}
            onPress={() => {
              setFilter(f.value);
              load(f.value);
            }}
            style={styles.filterChip}
          >
            {f.label}
          </Chip>
        ))}
      </ScrollView>
      <FlatList
        data={meetings}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="account-multiple-outline" title="No meetings" subtitle="Tap + to schedule a meeting" />
        }
        renderItem={({ item }) => (
          <List.Item
            title={item.title || 'Meeting'}
            description={[
              item.datetime ? dayjs(item.datetime).format('DD MMM YYYY, hh:mm A') : null,
              item.place,
            ]
              .filter(Boolean)
              .join(' · ')}
            titleNumberOfLines={1}
            descriptionNumberOfLines={1}
            left={() => <List.Icon icon={item.mode === 'online' ? 'video-outline' : 'map-marker-outline'} />}
            right={() => <StatusBadge status={item.status} />}
            onPress={() => navigation.navigate('MeetingDetail', { meetingId: item.id })}
            style={styles.item}
          />
        )}
      />
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('MeetingForm', {})} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  filterRow: { marginBottom: 4, maxHeight: 48 },
  filterContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { marginRight: 8 },
  list: { paddingBottom: 96, paddingTop: 8 },
  item: { backgroundColor: '#fff', marginHorizontal: 12, marginVertical: 4, borderRadius: 12 },
  fab: { position: 'absolute', right: 20, bottom: 24, backgroundColor: '#2F5DE3' },
});
