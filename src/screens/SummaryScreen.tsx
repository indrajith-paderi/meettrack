import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, Text, Card, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { SummaryStats } from '../models/types';
import { getSummaryStats } from '../db/repositories/summary';
import { shareTextToWhatsApp, buildSummaryShareText } from '../services/share';
import { TIGHT_FONT_SCALE } from '../utils/responsive';

export default function SummaryScreen() {
  const [stats, setStats] = useState<SummaryStats | null>(null);

  useFocusEffect(
    useCallback(() => {
      getSummaryStats().then(setStats);
    }, []),
  );

  if (!stats) return null;

  const share = () => shareTextToWhatsApp(buildSummaryShareText(stats));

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
        <Text variant="displaySmall" style={{ color }} maxFontSizeMultiplier={TIGHT_FONT_SCALE} numberOfLines={1}>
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
  card: { borderRadius: 12, marginBottom: 12 },
  cardTitle: { marginBottom: 10 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusLabel: { flex: 1, color: '#374151' },
  statusValue: { fontWeight: '700' },
  shareBtn: { marginTop: 8, borderRadius: 12 },
});
