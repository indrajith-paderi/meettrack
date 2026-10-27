import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, Text, Card, Button, List, Chip } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import dayjs from 'dayjs';
import { SummaryStats, Meeting, MeetingStatus } from '../models/types';
import { getSummaryStats } from '../db/repositories/summary';
import { listMeetings } from '../db/repositories/meetings';
import { getTagUsageCounts } from '../db/repositories/tags';
import { shareTextToWhatsApp, buildSummaryShareText } from '../services/share';
import { statusColors } from '../theme/theme';
import StatusBadge from '../components/StatusBadge';
import { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function SummaryScreen() {
  const navigation = useNavigation<Nav>();
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [recentMeetings, setRecentMeetings] = useState<Meeting[]>([]);
  const [topTags, setTopTags] = useState<{ name: string; count: number }[]>([]);

  useFocusEffect(
    useCallback(() => {
      getSummaryStats().then(setStats);
      listMeetings().then((m) => setRecentMeetings(m.slice(0, 5)));
      getTagUsageCounts(8).then(setTopTags);
    }, []),
  );

  if (!stats) return null;

  const share = () => shareTextToWhatsApp(buildSummaryShareText(stats));
  const statusEntries = Object.entries(stats.meetingsByStatus) as [MeetingStatus, number][];
  const total = statusEntries.reduce((sum, [, c]) => sum + c, 0);

  return (
    <View style={styles.container}>
      <Appbar.Header elevated>
        <Appbar.Content title="Summary" />
        <Appbar.Action icon="share-variant-outline" onPress={share} />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.grid}>
          <StatCard label="Events" value={stats.totalEvents} color="#2F5DE3" />
          <StatCard label="Meetings" value={stats.totalMeetings} color="#00B894" />
          <StatCard label="Notes" value={stats.totalNotes} color="#FF8A5B" />
          <StatCard label="Resolutions" value={stats.totalResolutions} color="#9B59B6" />
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Meetings by status</Text>
            {total > 0 ? (
              <View style={styles.stackedBar}>
                {statusEntries
                  .filter(([, c]) => c > 0)
                  .map(([status, count]) => (
                    <View
                      key={status}
                      style={{ flex: count, backgroundColor: statusColors[status] }}
                    />
                  ))}
              </View>
            ) : null}
            <StatusRow label="Scheduled" value={stats.meetingsByStatus.scheduled} color="#2F5DE3" />
            <StatusRow label="Closed" value={stats.meetingsByStatus.closed} color="#00B894" />
            <StatusRow label="Rescheduled" value={stats.meetingsByStatus.rescheduled} color="#FF8A5B" />
            <StatusRow label="Follow-up" value={stats.meetingsByStatus.followup} color="#9B59B6" />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Upcoming follow-ups</Text>
            <Text variant="displaySmall" style={{ color: '#9B59B6' }}>
              {stats.upcomingFollowups}
            </Text>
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

        <Card style={styles.card}>
          <Card.Content style={styles.recentHeaderRow}>
            <Text variant="titleMedium">Recent meetings</Text>
          </Card.Content>
          {recentMeetings.length === 0 ? (
            <Card.Content>
              <Text variant="bodySmall" style={styles.emptyHint}>No meetings yet.</Text>
            </Card.Content>
          ) : (
            recentMeetings.map((m) => (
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

        <Button mode="contained" icon="whatsapp" onPress={share} style={styles.shareBtn} contentStyle={{ height: 48 }}>
          Share summary to WhatsApp
        </Button>
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Card style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <Card.Content>
        <Text variant="displaySmall" style={{ color }} numberOfLines={1}>
          {value}
        </Text>
        <Text variant="bodyMedium" style={styles.statLabel} numberOfLines={1}>
          {label}
        </Text>
      </Card.Content>
    </Card>
  );
}

function StatusRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.statusRow}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text variant="bodyMedium" style={styles.statusLabel}>{label}</Text>
      <Text variant="bodyMedium" style={styles.statusValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FC' },
  body: { padding: 16, paddingBottom: 48 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  statCard: { width: '47%', borderRadius: 12 },
  statLabel: { color: '#6B7280', marginTop: 2 },
  card: { borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  cardTitle: { marginBottom: 10 },
  stackedBar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 14, backgroundColor: '#EEF1FB' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusLabel: { flex: 1, color: '#374151' },
  statusValue: { fontWeight: '700' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagChip: { backgroundColor: '#EEF1FB' },
  recentHeaderRow: { paddingBottom: 0 },
  emptyHint: { color: '#9AA3B5', paddingBottom: 8 },
  shareBtn: { marginTop: 8, borderRadius: 12 },
});
