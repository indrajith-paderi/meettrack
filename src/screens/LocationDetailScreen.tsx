import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, ScrollView, Linking } from 'react-native';
import { Appbar, Text, Divider, List, Button, Avatar } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { LocationItem, LocationType, Meeting, Contact } from '../models/types';
import { getLocation } from '../db/repositories/locations';
import { getLocationType } from '../db/repositories/locationTypes';
import { listMeetings } from '../db/repositories/meetings';
import { listContacts } from '../db/repositories/contacts';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'LocationDetail'>;

export default function LocationDetailScreen({ route, navigation }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { locationId } = route.params;
  const [location, setLocation] = useState<LocationItem | null>(null);
  const [locationType, setLocationType] = useState<LocationType | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const l = await getLocation(locationId);
        setLocation(l);
        setLocationType(l?.locationTypeId ? await getLocationType(l.locationTypeId) : null);
        setMeetings(await listMeetings({ locationId }));
        setContacts(await listContacts({ locationId }));
      })();
    }, [locationId]),
  );

  if (!location) return null;

  const openMap = () => {
    if (location.lat == null || location.lng == null) return;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`);
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={location.name || 'Location'} />
        <Appbar.Action icon="pencil-outline" onPress={() => navigation.navigate('LocationForm', { locationId })} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        {locationType ? (
          <Text variant="titleMedium" style={styles.type}>
            {locationType.name}
          </Text>
        ) : null}
        {[location.district, location.state].filter(Boolean).length ? (
          <Text variant="bodyMedium" style={styles.meta}>
            {[location.district, location.state].filter(Boolean).join(', ')}
          </Text>
        ) : null}
        {location.note ? <Text variant="bodyMedium" style={styles.desc}>{location.note}</Text> : null}
        {location.lat != null && location.lng != null ? (
          <List.Item
            title="View on map"
            description={`${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`}
            left={() => <List.Icon icon="map-marker-outline" />}
            onPress={openMap}
            style={styles.mapRow}
          />
        ) : null}

        <Divider style={styles.divider} />

        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium">Contacts ({contacts.length})</Text>
        </View>
        {contacts.length === 0 ? (
          <EmptyState icon="account-group-outline" title="No contacts linked here yet" />
        ) : (
          contacts.map((c) => (
            <List.Item
              key={c.id}
              title={c.name || 'Unnamed contact'}
              titleNumberOfLines={1}
              left={() => <Avatar.Text size={36} label={(c.name || '?').charAt(0).toUpperCase()} />}
              onPress={() => navigation.navigate('ContactDetail', { contactId: c.id })}
            />
          ))
        )}

        <Divider style={styles.divider} />

        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium">Meetings ({meetings.length})</Text>
          <Button compact mode="text" onPress={() => navigation.navigate('MeetingForm', { locationId })}>
            + New
          </Button>
        </View>
        {meetings.length === 0 ? (
          <EmptyState icon="account-multiple-outline" title="No meetings here yet" />
        ) : (
          meetings.map((m) => (
            <List.Item
              key={m.id}
              title={m.title || 'Meeting'}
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

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { padding: 16, paddingBottom: 48 },
  type: { fontWeight: '700' },
  meta: { color: c.textMuted, marginTop: 4 },
  desc: { marginTop: 10 },
  mapRow: { marginTop: 10, paddingHorizontal: 0 },
  divider: { marginVertical: 16 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
}));
