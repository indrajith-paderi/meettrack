import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, FlatList, ScrollView } from 'react-native';
import { Appbar, List, FAB, Chip, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { Meeting, MeetingStatus } from '../models/types';
import { listMeetings } from '../db/repositories/meetings';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import SkeletonList from '../components/Skeleton';
import ContactPickerField from '../components/ContactPickerField';
import LocationPickerField from '../components/LocationPickerField';
import { makeStyles } from '../theme/ThemeProvider';

const MODE_ICONS: Record<'online' | 'offline' | 'call', string> = {
  online: 'video-outline',
  offline: 'map-marker-outline',
  call: 'phone-outline',
};

const FILTERS: Array<{ label: string; value: MeetingStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Closed', value: 'closed' },
  { label: 'Rescheduled', value: 'rescheduled' },
  { label: 'Follow-up', value: 'followup' },
];

export default function MeetingsListScreen({ navigation }: any) {
  const styles = useStyles();
  const [filter, setFilter] = useState<MeetingStatus | 'all'>('all');
  const [filterContactId, setFilterContactId] = useState<string | null>(null);
  const [filterLocationId, setFilterLocationId] = useState<string | null>(null);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  // null until the first load finishes, so the skeleton shows instead of a false "No meetings".
  const [meetings, setMeetings] = useState<Meeting[] | null>(null);

  const load = useCallback(
    async (status: MeetingStatus | 'all', contactId: string | null, locationId: string | null) => {
      const data = await listMeetings({
        status: status === 'all' ? undefined : status,
        contactId: contactId ?? undefined,
        locationId: locationId ?? undefined,
      });
      setMeetings(data);
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      load(filter, filterContactId, filterLocationId);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [load, filter, filterContactId, filterLocationId]),
  );

  const activeExtraFilters = (filterContactId ? 1 : 0) + (filterLocationId ? 1 : 0);

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Meetings" />
        <Appbar.Action
          icon={activeExtraFilters > 0 ? 'filter' : 'filter-outline'}
          onPress={() => setShowMoreFilters((v) => !v)}
        />
      </AppHeader>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <Chip
              key={f.value}
              selected={active}
              mode={active ? 'flat' : 'outlined'}
              onPress={() => setFilter(f.value)}
              style={[styles.filterChip, active ? styles.filterChipActive : styles.filterChipInactive]}
              textStyle={active ? styles.filterChipActiveText : undefined}
            >
              {f.label}
            </Chip>
          );
        })}
      </ScrollView>

      {showMoreFilters ? (
        <View style={styles.moreFilters}>
          <ContactPickerField label="Filter by contact" contactId={filterContactId} onChange={setFilterContactId} />
          <LocationPickerField label="Filter by location" locationId={filterLocationId} onChange={setFilterLocationId} />
          {activeExtraFilters > 0 ? (
            <Button
              compact
              mode="text"
              onPress={() => {
                setFilterContactId(null);
                setFilterLocationId(null);
              }}
              style={styles.clearFiltersBtn}
            >
              Clear these filters
            </Button>
          ) : null}
        </View>
      ) : null}

      {meetings === null ? (
        <SkeletonList trailing />
      ) : (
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
            left={() => <List.Icon icon={item.mode ? MODE_ICONS[item.mode] : 'calendar-blank-outline'} />}
            right={() => <StatusBadge status={item.status} />}
            onPress={() => navigation.navigate('MeetingDetail', { meetingId: item.id })}
            style={styles.item}
          />
        )}
      />
      )}
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('MeetingForm', {})} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  filterRow: { marginTop: 10, marginBottom: 4, maxHeight: 48 },
  filterContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { marginRight: 8 },
  filterChipActive: { backgroundColor: c.primary },
  filterChipActiveText: { color: c.onPrimary },
  filterChipInactive: { backgroundColor: c.card },
  moreFilters: { paddingHorizontal: 16, paddingTop: 8 },
  clearFiltersBtn: { alignSelf: 'flex-start', marginTop: -4, marginBottom: 4 },
  list: { paddingBottom: 96, paddingTop: 8 },
  item: { backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder, marginHorizontal: 12, marginVertical: 4, borderRadius: 14 },
  fab: { position: 'absolute', right: 20, bottom: 24, backgroundColor: c.primary },
}));
