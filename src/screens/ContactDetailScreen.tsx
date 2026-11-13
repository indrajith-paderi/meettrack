import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, ScrollView, Image, Linking } from 'react-native';
import { Appbar, Avatar, Text, Chip, Card, List, Button, IconButton } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import dayjs from 'dayjs';
import { RootStackParamList } from '../navigation/types';
import { Contact, Meeting, LocationItem } from '../models/types';
import { getContact } from '../db/repositories/contacts';
import { listMeetings } from '../db/repositories/meetings';
import { getPosition } from '../db/repositories/positions';
import { getDepartment } from '../db/repositories/departments';
import { getLocation } from '../db/repositories/locations';
import { openWhatsAppChat } from '../services/share';
import StatusBadge from '../components/StatusBadge';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'ContactDetail'>;

export default function ContactDetailScreen({ route, navigation }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { contactId } = route.params;
  const [contact, setContact] = useState<Contact | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [positionName, setPositionName] = useState<string | null>(null);
  const [departmentName, setDepartmentName] = useState<string | null>(null);
  const [location, setLocation] = useState<LocationItem | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const c = await getContact(contactId);
        setContact(c);
        setMeetings(await listMeetings({ contactId }));
        setPositionName(c?.positionId ? (await getPosition(c.positionId))?.name ?? null : null);
        setDepartmentName(c?.departmentId ? (await getDepartment(c.departmentId))?.name ?? null : null);
        setLocation(c?.locationId ? await getLocation(c.locationId) : null);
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
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={contact.name || 'Contact'} />
        <Appbar.Action icon="pencil-outline" onPress={() => navigation.navigate('ContactForm', { contactId })} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        <View style={styles.header}>
          {contact.photoUri ? (
            <Image source={{ uri: contact.photoUri }} style={styles.avatarImg} />
          ) : (
            <Avatar.Text size={72} label={(contact.name || '?').charAt(0).toUpperCase()} />
          )}
          <Text variant="titleLarge" style={styles.name}>
            {contact.name || 'Unnamed contact'}
          </Text>
          {positionName || departmentName ? (
            <Text variant="bodyMedium" style={styles.sub}>
              {[positionName, departmentName].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          {contact.phoneContactId ? (
            <Chip compact icon="cellphone-link" style={styles.syncedChip} textStyle={styles.syncedChipText}>
              Imported from phone contacts
            </Chip>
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

        <Card style={styles.card}>
          {phones.map((p, i) => (
            <List.Item
              key={i}
              title={p.value}
              description={p.tag ?? undefined}
              left={() => <List.Icon icon="phone-outline" />}
              right={() => (
                <IconButton
                  icon="whatsapp"
                  iconColor="#25D366"
                  onPress={() => openWhatsAppChat(p.value!)}
                />
              )}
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
          {location ? (
            <List.Item
              title={location.name || 'Unnamed location'}
              description={[location.district, location.state].filter(Boolean).join(', ') || undefined}
              left={() => <List.Icon icon="office-building-outline" />}
              onPress={() => navigation.navigate('LocationDetail', { locationId: location.id })}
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
          {phones.length === 0 && !contact.email && !location && contact.lat == null ? (
            <List.Item title="No contact details yet" left={() => <List.Icon icon="information-outline" />} />
          ) : null}
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium">Meetings ({meetings.length})</Text>
          <Button compact mode="text" onPress={() => navigation.navigate('MeetingForm', { contactId })}>
            + New
          </Button>
        </View>
        <Card style={styles.card}>
          {meetings.length === 0 ? (
            <List.Item title="No meetings yet" left={() => <List.Icon icon="calendar-blank-outline" />} />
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
        </Card>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { padding: 16 },
  header: { alignItems: 'center', marginBottom: 16 },
  avatarImg: { width: 72, height: 72, borderRadius: 36 },
  name: { marginTop: 10, fontWeight: '700' },
  sub: { color: c.textMuted, marginTop: 2 },
  syncedChip: { marginTop: 8, backgroundColor: c.successContainer },
  syncedChipText: { color: c.onSuccessContainer },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, justifyContent: 'center' },
  tag: { backgroundColor: c.chipBg },
  card: { borderRadius: 16, marginBottom: 16, backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
}));
