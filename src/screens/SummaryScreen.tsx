import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import AppHeader from '../components/AppHeader';
import { Appbar, Text, Card, Button, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';
import { SummaryStats, Meeting, MeetingStatus } from '../models/types';
import { getSummaryStats } from '../db/repositories/summary';
import { listMeetings } from '../db/repositories/meetings';
import { getTagUsageCounts } from '../db/repositories/tags';
import { shareTextToWhatsApp, buildSummaryShareText } from '../services/share';
import { statusColors } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const STATUS_ICONS: Record<MeetingStatus, keyof typeof MaterialCommunityIcons.glyphMap> = {
  scheduled: 'calendar-clock-outline',
  closed: 'check-circle-outline',
  rescheduled: 'calendar-sync-outline',
  followup: 'arrow-right-circle-outline',
};

const STATUS_LABELS: Record<MeetingStatus, string> = {
  scheduled: 'Scheduled',
  closed: 'Closed',
  rescheduled: 'Rescheduled',
  followup: 'Follow-up',
};

export default function SummaryScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [recentMeetings, setRecentMeetings] = useState<Meeting[]>([]);
  const [topTags, setTopTags] = useState<{ name: string; count: number }[]>([]);

  useFocusEffect(
    useCallback(() => {
      getSummaryStats().then(setStats);
      listMeetings().then((m) => setRecentMeetings(m.slice(0, 6)));
      getTagUsageCounts(8).then(setTopTags);
    }, []),
  );

  if (!stats) return null;

  const share = () => shareTextToWhatsApp(buildSummaryShareText(stats));
  const statusEntries = Object.entries(stats.meetingsByStatus) as [MeetingStatus, number][];
  const maxStatusCount = Math.max(1, ...statusEntries.map(([, c]) => c));

  return (
    <View style={styles.container}>
      <AppHeader>
        <Appbar.Content title="Summary" />
        <Appbar.Action icon="share-variant-outline" onPress={share} />
      </AppHeader>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 48 + insets.bottom }]}>
        <View style={styles.heroRow}>
          <View style={styles.heroPrimary}>
            <Text variant="displayMedium" style={styles.heroNumber} numberOfLines={1}>
              {stats.totalMeetings}
            </Text>
            <Text variant="bodyMedium" style={styles.heroLabel}>Total meetings</Text>
          </View>
          <View style={styles.heroPills}>
            <Pill icon="calendar-blank-outline" value={stats.totalEvents} label="Events" color="#2F5DE3" />
            <Pill icon="note-text-outline" value={stats.totalNotes} label="Notes" color="#DB8A33" />
            <Pill icon="check-decagram-outline" value={stats.totalResolutions} label="Resolved" color="#0E8F75" />
          </View>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Meeting status</Text>
            {statusEntries.map(([status, count]) => (
              <View key={status} style={styles.statusRow}>
                <MaterialCommunityIcons name={STATUS_ICONS[status]} size={18} color={statusColors[status]} style={styles.statusIcon} />
                <Text variant="bodyMedium" style={styles.statusLabel}>{STATUS_LABELS[status]}</Text>
                <View style={styles.statusBarTrack}>
                  <View
                    style={[
                      styles.statusBarFill,
                      { width: `${(count / maxStatusCount) * 100}%`, backgroundColor: statusColors[status] },
                    ]}
                  />
                </View>
                <Text variant="bodyMedium" style={styles.statusCount}>{count}</Text>
              </View>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content style={styles.followupRow}>
            <View style={styles.followupIconWrap}>
              <MaterialCommunityIcons name="bell-ring-outline" size={22} color="#6457C6" />
            </View>
            <View style={styles.followupTextCol}>
              <Text variant="titleMedium">{stats.upcomingFollowups} upcoming follow-up{stats.upcomingFollowups === 1 ? '' : 's'}</Text>
              <Text variant="bodySmall" style={styles.hint}>Based on the next-follow-up date on your meeting notes</Text>
            </View>
          </Card.Content>
        </Card>

        {topTags.length > 0 ? (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>Most used tags</Text>
              <View style={styles.tagRow}>
                {topTags.map((t) => (
                  <Chip key={t.name} compact style={styles.tagChip}>
                    {t.name} · {t.count}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>
        ) : null}

        <Text variant="titleMedium" style={styles.sectionHeading}>Recent meetings</Text>
        {recentMeetings.length === 0 ? (
          <Text variant="bodySmall" style={styles.hint}>No meetings yet.</Text>
        ) : (
          <View style={styles.timeline}>
            {recentMeetings.map((m, i) => (
              <View key={m.id} style={styles.timelineRow}>
                <View style={styles.timelineGutter}>
                  <View style={[styles.timelineDot, { backgroundColor: statusColors[m.status] }]} />
                  {i < recentMeetings.length - 1 ? <View style={styles.timelineLine} /> : null}
                </View>
                <View
                  style={styles.timelineCard}
                  onTouchEnd={() => navigation.navigate('MeetingDetail', { meetingId: m.id })}
                >
                  <Text variant="bodyMedium" style={styles.timelineTitle} numberOfLines={1}>
                    {m.title || 'Meeting'}
                  </Text>
                  <Text variant="bodySmall" style={styles.timelineMeta} numberOfLines={1}>
                    {m.datetime ? dayjs(m.datetime).format('DD MMM YYYY, hh:mm A') : 'No date set'} · {STATUS_LABELS[m.status]}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <Button mode="contained" icon="whatsapp" onPress={share} style={styles.shareBtn} contentStyle={{ height: 48 }}>
          Share summary to WhatsApp
        </Button>
      </ScrollView>
    </View>
  );
}

function Pill({ icon, value, label, color }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; value: number; label: string; color: string }) {
  return (
    <View style={styles.pill}>
      <View style={[styles.pillIconWrap, { backgroundColor: `${color}1F` }]}>
        <MaterialCommunityIcons name={icon} size={16} color={color} />
      </View>
      <Text variant="titleMedium" style={styles.pillValue} numberOfLines={1}>{value}</Text>
      <Text variant="bodySmall" style={styles.pillLabel} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { padding: 16 },
  heroRow: { flexDirection: 'row', alignItems: 'stretch', gap: 12, marginBottom: 14 },
  heroPrimary: {
    flex: 1,
    backgroundColor: '#2F5DE3',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  heroNumber: { color: '#FFFFFF', fontWeight: '800' },
  heroLabel: { color: '#D7E0FC', marginTop: 2 },
  heroPills: { flex: 1, justifyContent: 'space-between', gap: 6 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 8,
  },
  pillIconWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pillValue: { fontWeight: '700', minWidth: 20 },
  pillLabel: { color: '#9AA3B5', flexShrink: 1 },
  card: { borderRadius: 16, marginBottom: 14 },
  cardTitle: { marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  statusIcon: { marginRight: 8 },
  statusLabel: { width: 100, color: '#374151' },
  statusBarTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#EEF1FB', overflow: 'hidden', marginRight: 10 },
  statusBarFill: { height: '100%', borderRadius: 4 },
  statusCount: { width: 24, textAlign: 'right', fontWeight: '700', color: '#1C1E26' },
  followupRow: { flexDirection: 'row', alignItems: 'center' },
  followupIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EDE9FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  followupTextCol: { flex: 1 },
  hint: { color: '#9AA3B5' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagChip: { backgroundColor: '#EEF1FB' },
  sectionHeading: { marginBottom: 10, marginTop: 2 },
  timeline: { marginBottom: 14 },
  timelineRow: { flexDirection: 'row' },
  timelineGutter: { width: 24, alignItems: 'center' },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  timelineLine: { width: 2, flex: 1, backgroundColor: '#DBDEE8', marginVertical: 2 },
  timelineCard: { flex: 1, paddingBottom: 16, paddingLeft: 10 },
  timelineTitle: { fontWeight: '600', color: '#1C1E26' },
  timelineMeta: { color: '#9AA3B5', marginTop: 2 },
  shareBtn: { marginTop: 8, borderRadius: 14 },
});
