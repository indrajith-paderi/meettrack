import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, Text, Chip, Divider, List, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { EventItem, Meeting, Contact } from '../models/types';
import { getEvent } from '../db/repositories/events';
import { listMeetings } from '../db/repositories/meetings';
import { getContact } from '../db/repositories/contacts';
import { shareTextToWhatsApp, buildEventShareText } from '../services/share';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

export default function EventDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventItem | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const e = await getEvent(eventId);
        setEvent(e);
        setMeetings(await listMeetings({ eventId }));
        setContact(e?.contactId ? await getContact(e.contactId) : null);
      })();
    }, [eventId]),
  );

  if (!event) return null;

  const share = () => shareTextToWhatsApp(buildEventShareText(event, contact));

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={event.title || 'Event'} />
        <Appbar.Action icon="share-variant-outline" onPress={share} />
        <Appbar.Action icon="pencil-outline" onPress={() => navigation.navigate('EventForm', { eventId })} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        {event.date ? (
          <Text variant="titleMedium" style={styles.date}>
            {dayjs(event.date).format('dddd, DD MMM YYYY')}
          </Text>
        ) : null}
        {event.location ? <Text variant="bodyMedium" style={styles.meta}>{event.location}</Text> : null}
        {contact ? <Text variant="bodyMedium" style={styles.meta}>With: {contact.name}</Text> : null}
        {event.description ? <Text variant="bodyMedium" style={styles.desc}>{event.description}</Text> : null}
        {event.tags.length ? (
          <View style={styles.tagRow}>
            {event.tags.map((t) => (
              <Chip key={t} compact style={styles.tag}>
                {t}
              </Chip>
            ))}
          </View>
        ) : null}

        <Divider style={styles.divider} />

        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium">Meetings ({meetings.length})</Text>
          <Button compact mode="text" onPress={() => navigation.navigate('MeetingForm', { eventId })}>
            + New
          </Button>
        </View>
        {meetings.length === 0 ? (
          <EmptyState icon="account-multiple-outline" title="No meetings for this event yet" />
        ) : (
          meetings.map((m) => (
            <List.Item
              key={m.id}
              title={m.title || 'Meeting'}
              description={m.datetime ? dayjs(m.datetime).format('DD MMM YYYY, hh:mm A') : undefined}
              titleNumberOfLines={1}
              descriptionNumberOfLines={1}
              right={() => <StatusBadge status={m.status} />}
              onPress={() => navigation.navigate('MeetingDetail', { meetingId: m.id })}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { padding: 16, paddingBottom: 48 },
  date: { fontWeight: '700' },
  meta: { color: '#6B7280', marginTop: 4 },
  desc: { marginTop: 10 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: { backgroundColor: '#EEF1FB' },
  divider: { marginVertical: 16 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
});
