import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Appbar, TextInput, Button, Text, SegmentedButtons } from 'react-native-paper';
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

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingForm'>;

export default function MeetingFormScreen({ route, navigation }: Props) {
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
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={meetingId ? 'Edit Meeting' : 'New Meeting'} />
        {meetingId ? <Appbar.Action icon="delete-outline" onPress={remove} /> : null}
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.form}>
        <TextInput mode="outlined" label="Title" value={title} onChangeText={setTitle} style={styles.field} />

        <DateTimeField label="Date & time" value={datetime} onChange={setDatetime} mode="datetime" />

        <Text variant="labelLarge" style={styles.sectionLabel}>Mode</Text>
        <SegmentedButtons
          value={mode ?? ''}
          onValueChange={(v) => setMode((v || null) as MeetingMode)}
          style={styles.field}
          buttons={[
            { value: 'online', label: 'Online', icon: 'video-outline' },
            { value: 'offline', label: 'Offline', icon: 'map-marker-outline' },
          ]}
        />

        <TextInput mode="outlined" label="Place / link" value={place} onChangeText={setPlace} style={styles.field} placeholder="Zoom link, address, etc." />

        <EventPickerField label="Linked event" eventId={eventId} onChange={setEventId} />
        <ContactPickerField label="Primary contact" contactId={contactId} onChange={setContactId} />

        <Text variant="labelLarge" style={styles.sectionLabel}>Attendees</Text>
        <AttendeesEditor attendees={attendees} onChange={setAttendees} />

        <TextInput
          mode="outlined"
          label="Remind me (minutes before)"
          value={reminder}
          onChangeText={setReminder}
          keyboardType="numeric"
          style={[styles.field, styles.reminder]}
        />

        <Text variant="labelLarge" style={styles.sectionLabel}>Tags</Text>
        <TagEditor tags={tags} onChange={setTags} />

        <Button mode="contained" onPress={save} style={styles.save} contentStyle={{ height: 48 }}>
          Save meeting
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  form: { padding: 16, paddingBottom: 48 },
  field: { marginBottom: 12 },
  reminder: { marginTop: 8 },
  sectionLabel: { marginTop: 8, marginBottom: 8, color: '#6B7280' },
  save: { marginTop: 24, borderRadius: 12 },
});
