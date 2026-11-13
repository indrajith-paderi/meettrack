import React from 'react';
import { StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { MeetingStatus } from '../models/types';
import { statusColor, statusContainer } from '../theme/theme';
import { useColors } from '../theme/ThemeProvider';
import { TIGHT_FONT_SCALE } from '../utils/responsive';

const LABELS: Record<MeetingStatus, string> = {
  scheduled: 'Scheduled',
  closed: 'Closed',
  rescheduled: 'Rescheduled',
  followup: 'Follow-up',
};

export default function StatusBadge({ status }: { status: MeetingStatus }) {
  const c = useColors();
  const color = statusColor(c, status);
  return (
    <Chip
      compact
      style={[styles.chip, { backgroundColor: statusContainer(c, status) }]}
      textStyle={{ color, fontWeight: '600', fontSize: 12 }}
      maxFontSizeMultiplier={TIGHT_FONT_SCALE}
    >
      {LABELS[status]}
    </Chip>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 28, alignItems: 'center', justifyContent: 'center' },
});
