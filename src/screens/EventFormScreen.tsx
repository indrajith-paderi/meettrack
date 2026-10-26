import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Appbar, TextInput, Button, Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createEvent, deleteEvent, getEvent, updateEvent } from '../db/repositories/events';
import TagEditor from '../components/TagEditor';
import DateTimeField from '../components/DateTimeField';
import ContactPickerField from '../components/ContactPickerField';

type Props = NativeStackScreenProps<RootStackParamList, 'EventForm'>;

export default function EventFormScreen({ route, navigation }: Props) {
  const { eventId } = route.params ?? {};
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState<string | null>(null);
  const [contactId, setContactId] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    if (!eventId) return;
    (async () => {
      const e = await getEvent(eventId);
      if (!e) return;
      setTitle(e.title ?? '');
      setDescription(e.description ?? '');
      setLocation(e.location ?? '');
      setDate(e.date);
      setContactId(e.contactId);
      setTags(e.tags);
    })();
  }, [eventId]);

  const save = async () => {
    const input = {
      title: title || null,
      description: description || null,
      location: location || null,
      date,
      contactId,
      tags,
    };
    if (eventId) await updateEvent(eventId, input);
    else await createEvent(input);
    navigation.goBack();
  };

  const remove = () => {
    if (!eventId) return;
    Alert.alert('Delete event', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEvent(eventId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={eventId ? 'Edit Event' : 'New Event'} />
        {eventId ? <Appbar.Action icon="delete-outline" onPress={remove} /> : null}
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.form}>
        <TextInput mode="outlined" label="Title" value={title} onChangeText={setTitle} style={styles.field} />
        <TextInput
          mode="outlined"
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          style={styles.field}
        />
        <TextInput mode="outlined" label="Location" value={location} onChangeText={setLocation} style={styles.field} />

        <DateTimeField label="Date" value={date} onChange={setDate} mode="date" />
        <ContactPickerField label="Linked contact" contactId={contactId} onChange={setContactId} />

        <Text variant="labelLarge" style={styles.sectionLabel}>Tags</Text>
        <TagEditor tags={tags} onChange={setTags} />

        <Button mode="contained" onPress={save} style={styles.save} contentStyle={{ height: 48 }}>
          Save event
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  form: { padding: 16, paddingBottom: 48 },
  field: { marginBottom: 12 },
  sectionLabel: { marginTop: 8, marginBottom: 8, color: '#6B7280' },
  save: { marginTop: 24, borderRadius: 12 },
});
