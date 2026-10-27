import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Appbar, TextInput, Button, Text, SegmentedButtons, Card } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createMeeting, deleteMeeting, getMeeting, updateMeeting } from '../db/repositories/meetings';
import { scheduleMeetingReminder } from '../services/notifications';
import { Attendee, MeetingMode } from '../models/types';
import TagEditor from '../components/TagEditor';
import DateTimeField from '../components/DateTimeField';
import ContactPickerField from '../components/ContactPickerField';
import EventPickerField from '../components/EventPickerField';
import AttendeesEditor from '../components/AttendeesEditor';
import AppHeader from '../components/AppHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingForm'>;

export default function MeetingFormScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { meetingId, eventId: initialEventId, contactId: initialContactId, parentMeetingId } = route.params ?? {};
  const [title, setTitle] = useState('');
  const [eventId, setEventId] = useState<string | null>(initialEventId ?? null);
  const [contactId, setContactId] = useState<string | null>(initialContactId ?? null);
  const [datetime, setDatetime] = useState<string | null>(null);
  const [place, setPlace] = useState('');
  const [mode, setMode] = useState<MeetingMode>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [reminder, setReminder] = useState('15');

  useEffect(() => {
    if (!meetingId) return;
    (async () => {
      const m = await getMeeting(meetingId);
      if (!m) return;
      setTitle(m.title ?? '');
      setEventId(m.eventId);
      setContactId(m.contactId);
      setDatetime(m.datetime);
      setPlace(m.place ?? '');
      setMode(m.mode);
      setAttendees(m.attendees);
      setTags(m.tags);
      setReminder(m.reminderMinutesBefore != null ? String(m.reminderMinutesBefore) : '15');
    })();
  }, [meetingId]);

  const save = async () => {
    const input = {
      title: title || null,
      eventId,
      contactId,
      datetime,
      place: place || null,
      mode,
      attendees,
      tags,
      reminderMinutesBefore: reminder ? parseInt(reminder, 10) : null,
      ...(parentMeetingId ? { parentMeetingId } : {}),
    };
    const saved = meetingId ? await updateMeeting(meetingId, input) : await createMeeting(input);
    if (saved) await scheduleMeetingReminder(saved);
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
            <EventPickerField label="Event" eventId={eventId} onChange={setEventId} />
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
            <Text variant="labelLarge" style={styles.cardLabel}>Reminder & tags</Text>
            <TextInput
              mode="outlined"
              label="Remind me (minutes before)"
              value={reminder}
              onChangeText={setReminder}
              keyboardType="numeric"
              style={styles.field}
            />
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
