import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Appbar, TextInput, Button, Text, SegmentedButtons, Card } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createMeeting, deleteMeeting, getMeeting, updateMeeting } from '../db/repositories/meetings';
import { replaceReminders } from '../db/repositories/reminders';
import { scheduleMeetingReminder } from '../services/notifications';
import { Attendee, MeetingMode } from '../models/types';
import TagEditor from '../components/TagEditor';
import DateTimeField from '../components/DateTimeField';
import ContactPickerField from '../components/ContactPickerField';
import LocationPickerField from '../components/LocationPickerField';
import AttendeesEditor from '../components/AttendeesEditor';
import ReminderEditor, { ReminderDraft, draftsToOffsets, offsetMinutesToDraft } from '../components/ReminderEditor';
import AppHeader from '../components/AppHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingForm'>;

export default function MeetingFormScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { meetingId, locationId: initialLocationId, contactId: initialContactId, parentMeetingId } = route.params ?? {};
  const [title, setTitle] = useState('');
  const [locationId, setLocationId] = useState<string | null>(initialLocationId ?? null);
  const [contactId, setContactId] = useState<string | null>(initialContactId ?? null);
  const [datetime, setDatetime] = useState<string | null>(null);
  const [place, setPlace] = useState('');
  const [mode, setMode] = useState<MeetingMode>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [reminders, setReminders] = useState<ReminderDraft[]>([{ amount: '15', unit: 'minutes' }]);

  useEffect(() => {
    if (!meetingId) return;
    (async () => {
      const m = await getMeeting(meetingId);
      if (!m) return;
      setTitle(m.title ?? '');
      setLocationId(m.locationId);
      setContactId(m.contactId);
      setDatetime(m.datetime);
      setPlace(m.place ?? '');
      setMode(m.mode);
      setAttendees(m.attendees);
      setTags(m.tags);
      setReminders(m.reminders.length ? m.reminders.map((r) => offsetMinutesToDraft(r.offsetMinutes)) : []);
    })();
  }, [meetingId]);

  const save = async () => {
    const input = {
      title: title || null,
      locationId,
      contactId,
      datetime,
      place: place || null,
      mode,
      attendees,
      tags,
      ...(parentMeetingId ? { parentMeetingId } : {}),
    };
    const saved = meetingId ? await updateMeeting(meetingId, input) : await createMeeting(input);
    if (saved) {
      await replaceReminders(saved.id, draftsToOffsets(reminders));
      const withReminders = await getMeeting(saved.id);
      if (withReminders) await scheduleMeetingReminder(withReminders);
    }
    navigation.goBack();
  };

  const remove = () => {
    if (!meetingId) return;
    Alert.alert('Delete meeting', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteMeeting(meetingId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={meetingId ? 'Edit Meeting' : 'New Meeting'} />
        {meetingId ? <Appbar.Action icon="delete-outline" onPress={remove} /> : null}
      </AppHeader>
      <KeyboardAwareScrollView
        contentContainerStyle={{ ...styles.form, paddingBottom: 48 + insets.bottom }}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput mode="outlined" label="Title" value={title} onChangeText={setTitle} style={styles.field} />

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="labelLarge" style={styles.cardLabel}>When & where</Text>
            <DateTimeField label="Date & time" value={datetime} onChange={setDatetime} mode="datetime" />
            <SegmentedButtons
              value={mode ?? ''}
              onValueChange={(v) => setMode((v || null) as MeetingMode)}
              style={styles.field}
              buttons={[
                { value: 'online', label: 'Online', icon: 'video-outline' },
                { value: 'offline', label: 'Offline', icon: 'map-marker-outline' },
                { value: 'call', label: 'Call', icon: 'phone-outline' },
              ]}
            />
            <TextInput
              mode="outlined"
              label="Place / link"
              value={place}
              onChangeText={setPlace}
              style={styles.fieldLast}
              placeholder="Zoom link, address, etc."
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="labelLarge" style={styles.cardLabel}>Linked to</Text>
            <LocationPickerField label="Location" locationId={locationId} onChange={setLocationId} />
            <ContactPickerField label="Contact" contactId={contactId} onChange={setContactId} />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="labelLarge" style={styles.cardLabel}>Attendees</Text>
            <AttendeesEditor attendees={attendees} onChange={setAttendees} />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="labelLarge" style={styles.cardLabel}>Reminders</Text>
            <ReminderEditor reminders={reminders} onChange={setReminders} />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="labelLarge" style={styles.cardLabel}>Tags</Text>
            <TagEditor tags={tags} onChange={setTags} />
          </Card.Content>
        </Card>

        <Button mode="contained" onPress={save} style={styles.save} contentStyle={{ height: 48 }}>
          Save meeting
        </Button>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  form: { padding: 16 },
  card: { borderRadius: 16, marginBottom: 14 },
  cardLabel: { color: '#6B7280', marginBottom: 12 },
  field: { marginBottom: 12 },
  fieldLast: { marginBottom: 0 },
  save: { marginTop: 8, borderRadius: 14 },
});
