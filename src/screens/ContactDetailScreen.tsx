import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Linking } from 'react-native';
import { Appbar, Avatar, Text, Chip, Divider, List, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import dayjs from 'dayjs';
import { RootStackParamList } from '../navigation/types';
import { Contact, Meeting } from '../models/types';
import { getContact } from '../db/repositories/contacts';
import { listMeetings } from '../db/repositories/meetings';
import StatusBadge from '../components/StatusBadge';

type Props = NativeStackScreenProps<RootStackParamList, 'ContactDetail'>;

export default function ContactDetailScreen({ route, navigation }: Props) {
  const { contactId } = route.params;
  const [contact, setContact] = useState<Contact | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setContact(await getContact(contactId));
        setMeetings(await listMeetings({ contactId }));
      })();
    }, [contactId]),
  );

  if (!contact) return null;

  const phones = [
    { value: contact.phone1, tag: contact.phoneTag1 },
    { value: contact.phone2, tag: contact.phoneTag2 },
    { value: contact.phone3, tag: contact.phoneTag3 },
  ].filter((p) => p.value);

  const openMap = () => {
    if (contact.lat == null || contact.lng == null) return;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${contact.lat},${contact.lng}`);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={contact.name || 'Contact'} />
        <Appbar.Action icon="pencil-outline" onPress={() => navigation.navigate('ContactForm', { contactId })} />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.header}>
          {contact.photoUri ? (
            <Image source={{ uri: contact.photoUri }} style={styles.avatarImg} />
          ) : (
            <Avatar.Text size={72} label={(contact.name || '?').charAt(0).toUpperCase()} />
          )}
          <Text variant="titleLarge" style={styles.name}>
            {contact.name || 'Unnamed contact'}
          </Text>
          {contact.position || contact.place ? (
            <Text variant="bodyMedium" style={styles.sub}>
              {[contact.position, contact.place].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          {contact.tags.length ? (
            <View style={styles.tagRow}>
              {contact.tags.map((t) => (
                <Chip key={t} compact style={styles.tag}>
                  {t}
                </Chip>
              ))}
            </View>
          ) : null}
        </View>

        <Divider style={styles.divider} />

        {phones.map((p, i) => (
          <List.Item
            key={i}
            title={p.value}
            description={p.tag ?? undefined}
            left={() => <List.Icon icon="phone-outline" />}
            right={() => <List.Icon icon="whatsapp" color="#25D366" />}
            onPress={() => Linking.openURL(`tel:${p.value}`)}
          />
        ))}
        {contact.email ? (
          <List.Item
            title={contact.email}
            left={() => <List.Icon icon="email-outline" />}
            onPress={() => Linking.openURL(`mailto:${contact.email}`)}
          />
        ) : null}
        {contact.lat != null && contact.lng != null ? (
          <List.Item
            title="View on map"
            description={`${contact.lat.toFixed(5)}, ${contact.lng.toFixed(5)}`}
            left={() => <List.Icon icon="map-marker-outline" />}
            onPress={openMap}
          />
        ) : null}

        <Divider style={styles.divider} />

        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium">Meetings ({meetings.length})</Text>
          <Button
            compact
            mode="text"
            onPress={() => navigation.navigate('MeetingForm', { contactId })}
          >
            + New
          </Button>
        </View>
        {meetings.map((m) => (
          <List.Item
            key={m.id}
            title={m.title || 'Meeting'}
            description={m.datetime ? dayjs(m.datetime).format('DD MMM YYYY, hh:mm A') : undefined}
            titleNumberOfLines={1}
            descriptionNumberOfLines={1}
            right={() => <StatusBadge status={m.status} />}
            onPress={() => navigation.navigate('MeetingDetail', { meetingId: m.id })}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { padding: 16, paddingBottom: 48 },
  header: { alignItems: 'center', marginBottom: 8 },
  avatarImg: { width: 72, height: 72, borderRadius: 36 },
  name: { marginTop: 10, fontWeight: '700' },
  sub: { color: '#6B7280', marginTop: 2 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, justifyContent: 'center' },
  tag: { backgroundColor: '#EEF1FB' },
  divider: { marginVertical: 12 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
});
