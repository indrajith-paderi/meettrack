import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, ScrollView } from 'react-native';
import {
  Appbar,
  Text,
  Chip,
  Divider,
  List,
  Button,
  Portal,
  Modal,
  TextInput,
  IconButton,
} from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Meeting, MeetingNote, Contact, MeetingStatus } from '../models/types';
import { closeMeeting, getMeeting, getMeetingChain } from '../db/repositories/meetings';
import { addNote, listNotesForMeeting } from '../db/repositories/notes';
import { getContact } from '../db/repositories/contacts';
import { scheduleMeetingReminder, cancelMeetingReminder } from '../services/notifications';
import { shareTextGeneric, buildMeetingShareText } from '../services/share';
import StatusBadge from '../components/StatusBadge';
import DateTimeField from '../components/DateTimeField';
import { isSmallScreen, TIGHT_FONT_SCALE } from '../utils/responsive';
import { makeStyles } from '../theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingDetail'>;

const MODE_ICONS: Record<'online' | 'offline' | 'call', string> = {
  online: 'video-outline',
  offline: 'map-marker-outline',
  call: 'phone-outline',
};

export default function MeetingDetailScreen({ route, navigation }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { meetingId } = route.params;
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [chain, setChain] = useState<Meeting[]>([]);
  const [notes, setNotes] = useState<MeetingNote[]>([]);
  const [contact, setContact] = useState<Contact | null>(null);

  const [noteModal, setNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [resolutionText, setResolutionText] = useState('');
  const [followupDate, setFollowupDate] = useState<string | null>(null);

  const [actionModal, setActionModal] = useState<'rescheduled' | 'followup' | null>(null);
  const [nextDatetime, setNextDatetime] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const m = await getMeeting(meetingId);
    setMeeting(m);
    if (m?.contactId) setContact(await getContact(m.contactId));
    setChain(await getMeetingChain(meetingId));
    setNotes(await listNotesForMeeting(meetingId));
  }, [meetingId]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  if (!meeting) return null;

  const saveNote = async () => {
    await addNote(meeting.id, {
      note: noteText || null,
      resolution: resolutionText || null,
      nextFollowupDate: followupDate,
    });
    setNoteText('');
    setResolutionText('');
    setFollowupDate(null);
    setNoteModal(false);
    reload();
  };

  const doClose = async () => {
    const { meeting: updated } = await closeMeeting(meeting.id, 'closed');
    await cancelMeetingReminder(meeting);
    reload();
  };

  const openActionModal = (outcome: 'rescheduled' | 'followup') => {
    setNextDatetime(null);
    setActionModal(outcome);
  };

  const confirmAction = async () => {
    if (!actionModal) return;
    const { meeting: updated, next } = await closeMeeting(meeting.id, actionModal, {
      datetime: nextDatetime,
    });
    await cancelMeetingReminder(meeting);
    if (next) await scheduleMeetingReminder(next);
    setActionModal(null);
    reload();
    if (next) navigation.push('MeetingDetail', { meetingId: next.id });
  };

  const share = async () => {
    const text = buildMeetingShareText(meeting, notes, contact);
    await shareTextGeneric(text);
  };

  const isActive = meeting.status === 'scheduled';

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={meeting.title || 'Meeting'} />
        <Appbar.Action icon="share-variant-outline" onPress={share} />
        <Appbar.Action icon="pencil-outline" onPress={() => navigation.navigate('MeetingForm', { meetingId })} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        <View style={styles.headerRow}>
          <StatusBadge status={meeting.status} />
          {meeting.mode ? (
            <Chip compact icon={MODE_ICONS[meeting.mode]} style={styles.modeChip}>
              {meeting.mode}
            </Chip>
          ) : null}
        </View>

        {meeting.datetime ? (
          <Text variant="titleMedium" style={styles.datetime}>
            {dayjs(meeting.datetime).format('dddd, DD MMM YYYY · hh:mm A')}
          </Text>
        ) : null}
        {meeting.place ? <Text variant="bodyMedium" style={styles.meta}>{meeting.place}</Text> : null}
        {contact ? (
          <Text
            variant="bodyMedium"
            style={styles.meta}
            onPress={() => navigation.navigate('ContactDetail', { contactId: contact.id })}
          >
            With: {contact.name}
          </Text>
        ) : null}
        {meeting.attendees.length ? (
          <Text variant="bodyMedium" style={styles.meta}>
            Attendees: {meeting.attendees.map((a) => a.name).join(', ')}
          </Text>
        ) : null}
        {meeting.tags.length ? (
          <View style={styles.tagRow}>
            {meeting.tags.map((t) => (
              <Chip key={t} compact style={styles.tag}>
                {t}
              </Chip>
            ))}
          </View>
        ) : null}

        {isActive ? (
          <View style={[styles.actionRow, isSmallScreen && styles.actionRowStacked]}>
            <Button
              mode="contained"
              compact
              onPress={doClose}
              style={styles.actionBtn}
              labelStyle={styles.actionLabel}
              maxFontSizeMultiplier={TIGHT_FONT_SCALE}
            >
              Close
            </Button>
            <Button
              mode="contained-tonal"
              compact
              onPress={() => openActionModal('rescheduled')}
              style={styles.actionBtn}
              labelStyle={styles.actionLabel}
              maxFontSizeMultiplier={TIGHT_FONT_SCALE}
            >
              Reschedule
            </Button>
            <Button
              mode="contained-tonal"
              compact
              onPress={() => openActionModal('followup')}
              style={styles.actionBtn}
              labelStyle={styles.actionLabel}
              maxFontSizeMultiplier={TIGHT_FONT_SCALE}
            >
              Follow-up
            </Button>
          </View>
        ) : null}

        {chain.length > 1 ? (
          <>
            <Divider style={styles.divider} />
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Meeting chain
            </Text>
            {chain.map((m) => (
              <List.Item
                key={m.id}
                title={m.title || 'Meeting'}
                description={m.datetime ? dayjs(m.datetime).format('DD MMM YYYY, hh:mm A') : undefined}
                titleNumberOfLines={1}
                descriptionNumberOfLines={1}
                right={() => <StatusBadge status={m.status} />}
                onPress={() => m.id !== meeting.id && navigation.push('MeetingDetail', { meetingId: m.id })}
                style={m.id === meeting.id ? styles.currentChainItem : undefined}
              />
            ))}
          </>
        ) : null}

        <Divider style={styles.divider} />
        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium">Notes & resolutions</Text>
          <IconButton icon="plus-circle-outline" onPress={() => setNoteModal(true)} />
        </View>
        {notes.map((n) => (
          <View key={n.id} style={styles.noteCard}>
            <Text variant="bodySmall" style={styles.noteDate}>
              {dayjs(n.createdAt).format('DD MMM YYYY, hh:mm A')}
            </Text>
            {n.note ? <Text variant="bodyMedium">{n.note}</Text> : null}
            {n.resolution ? (
              <Text variant="bodyMedium" style={styles.resolution}>
                Resolution: {n.resolution}
              </Text>
            ) : null}
            {n.nextFollowupDate ? (
              <Text variant="bodySmall" style={styles.followup}>
                Next follow-up: {dayjs(n.nextFollowupDate).format('DD MMM YYYY')}
              </Text>
            ) : null}
          </View>
        ))}
      </ScrollView>

      <Portal>
        <Modal visible={noteModal} onDismiss={() => setNoteModal(false)} contentContainerStyle={styles.modal}>
          <Text variant="titleMedium" style={styles.modalTitle}>Add note</Text>
          <TextInput mode="outlined" label="Note" value={noteText} onChangeText={setNoteText} multiline style={styles.modalField} />
          <TextInput mode="outlined" label="Resolution" value={resolutionText} onChangeText={setResolutionText} multiline style={styles.modalField} />
          <DateTimeField label="Next follow-up" value={followupDate} onChange={setFollowupDate} mode="date" />
          <Button mode="contained" onPress={saveNote} style={styles.modalSave}>
            Save
          </Button>
        </Modal>

        <Modal visible={!!actionModal} onDismiss={() => setActionModal(null)} contentContainerStyle={styles.modal}>
          <Text variant="titleMedium" style={styles.modalTitle}>
            {actionModal === 'rescheduled' ? 'Reschedule meeting' : 'Create follow-up meeting'}
          </Text>
          <DateTimeField label="New date & time" value={nextDatetime} onChange={setNextDatetime} mode="datetime" />
          <Button mode="contained" onPress={confirmAction} style={styles.modalSave}>
            Confirm
          </Button>
        </Modal>
      </Portal>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  body: { padding: 16, paddingBottom: 48 },
  headerRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  modeChip: { backgroundColor: c.chipBg },
  datetime: { fontWeight: '700', marginBottom: 4 },
  meta: { color: c.textMuted, marginTop: 2 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: { backgroundColor: c.chipBg },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  actionRowStacked: { flexDirection: 'column' },
  actionBtn: { flex: 1 },
  actionLabel: { fontSize: 13 },
  divider: { marginVertical: 16 },
  sectionTitle: { marginBottom: 4 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  currentChainItem: { backgroundColor: c.chipBg, borderRadius: 8 },
  noteCard: { backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder, borderRadius: 12, padding: 12, marginBottom: 8 },
  noteDate: { color: c.textFaint, marginBottom: 4 },
  resolution: { marginTop: 4, color: c.success },
  followup: { marginTop: 4, color: c.followUp },
  modal: { backgroundColor: c.card, margin: 20, borderRadius: 16, padding: 16 },
  modalTitle: { marginBottom: 12 },
  modalField: { marginBottom: 12 },
  modalSave: { marginTop: 8 },
}));
