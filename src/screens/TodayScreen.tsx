import React, { useCallback, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, Text, Card, List, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import { Meeting, MeetingStatus } from '../models/types';
import { listMeetings } from '../db/repositories/meetings';
import { shareTextToWhatsApp, buildTodayScheduleShareText } from '../services/share';
import StatusBadge from '../components/StatusBadge';
import { Shimmer, SkeletonBlock, SkeletonRows } from '../components/Skeleton';
import { statusColors } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MODE_ICONS: Record<'online' | 'offline' | 'call', keyof typeof MaterialCommunityIcons.glyphMap> = {
  online: 'video-outline',
  offline: 'map-marker-outline',
  call: 'phone-outline',
};

const STATUS_LABELS: Record<MeetingStatus, string> = {
  scheduled: 'Scheduled',
  closed: 'Closed',
  rescheduled: 'Rescheduled',
  followup: 'Follow-up',
};

export default function TodayScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [meetings, setMeetings] = useState<Meeting[] | null>(null);

  const load = useCallback(async () => {
    const startOfDay = dayjs().startOf('day').toISOString();
    const startOfTomorrow = dayjs().add(1, 'day').startOf('day').toISOString();
    const data = await listMeetings({ datetimeFrom: startOfDay, datetimeTo: startOfTomorrow });
    setMeetings(data.slice().reverse()); // listMeetings orders newest-first, we want ascending by time
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!meetings) {
    return (
      <View style={styles.container}>
        <AppHeader>
          <Appbar.Content title="Today" />
        </AppHeader>
        <Shimmer style={styles.skeleton}>
          <SkeletonBlock height={108} radius={20} style={styles.skeletonHero} />
          <SkeletonBlock width={96} height={16} style={styles.skeletonHeading} />
          <SkeletonRows rows={4} trailing />
        </Shimmer>
      </View>
    );
  }

  const share = () => shareTextToWhatsApp(buildTodayScheduleShareText(meetings));

  const statusCounts: Partial<Record<MeetingStatus, number>> = {};
  for (const m of meetings) statusCounts[m.status] = (statusCounts[m.status] ?? 0) + 1;
  const statusEntries = Object.entries(statusCounts) as [MeetingStatus, number][];

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Today" />
        <Appbar.Action icon="whatsapp" onPress={share} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        <View style={styles.hero}>
          <Text variant="displayMedium" style={styles.heroNumber} numberOfLines={1}>
            {meetings.length}
          </Text>
          <Text variant="bodyMedium" style={styles.heroLabel}>
            meeting{meetings.length === 1 ? '' : 's'} today, {dayjs().format('ddd DD MMM')}
          </Text>
        </View>

        {statusEntries.length > 0 ? (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>Status</Text>
              <View style={styles.statusRow}>
                {statusEntries.map(([status, count]) => (
                  <View key={status} style={styles.statusPill}>
                    <View style={[styles.statusDot, { backgroundColor: statusColors[status] }]} />
                    <Text variant="bodyMedium">{STATUS_LABELS[status]}: {count}</Text>
                  </View>
                ))}
              </View>
            </Card.Content>
          </Card>
        ) : null}

        <Text variant="titleMedium" style={styles.sectionHeading}>Schedule</Text>
        {meetings.length === 0 ? (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="bodyMedium" style={styles.hint}>Nothing on your schedule today.</Text>
            </Card.Content>
          </Card>
        ) : (
          <Card style={styles.card}>
            {meetings.map((m) => (
              <List.Item
                key={m.id}
                title={m.title || 'Meeting'}
                description={[m.datetime ? dayjs(m.datetime).format('hh:mm A') : 'No time set', m.place]
                  .filter(Boolean)
                  .join(' · ')}
                titleNumberOfLines={1}
                descriptionNumberOfLines={1}
                left={() => <List.Icon icon={m.mode ? MODE_ICONS[m.mode] : 'calendar-blank-outline'} />}
                right={() => <StatusBadge status={m.status} />}
                onPress={() => navigation.navigate('MeetingDetail', { meetingId: m.id })}
              />
            ))}
          </Card>
        )}

        <Button mode="contained" icon="whatsapp" onPress={share} style={styles.shareBtn} contentStyle={{ height: 48 }}>
          Share this schedule to WhatsApp
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  skeleton: { flex: 1, paddingTop: 16 },
  skeletonHero: { width: undefined, marginHorizontal: 16, marginBottom: 20 },
  skeletonHeading: { marginHorizontal: 16, marginBottom: 8 },
  body: { padding: 16 },
  hero: {
    backgroundColor: '#2F5DE3',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  heroNumber: { color: '#FFFFFF', fontWeight: '800' },
  heroLabel: { color: '#D7E0FC', marginTop: 2 },
  card: { borderRadius: 16, marginBottom: 14, backgroundColor: '#FFFFFF' },
  cardTitle: { marginBottom: 10 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  sectionHeading: { marginBottom: 10, marginTop: 2 },
  hint: { color: '#9AA3B5' },
  shareBtn: { marginTop: 8, borderRadius: 14 },
});
