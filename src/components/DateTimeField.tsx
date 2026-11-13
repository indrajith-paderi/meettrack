import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { makeStyles } from '../theme/ThemeProvider';

interface Props {
  label: string;
  value: string | null; // ISO
  onChange: (iso: string | null) => void;
  mode?: 'date' | 'time' | 'datetime';
}

export default function DateTimeField({ label, value, onChange, mode = 'datetime' }: Props) {
  const styles = useStyles();
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const current = value ? new Date(value) : new Date();

  const onPickDate = (event: DateTimePickerEvent, selected?: Date) => {
    setShowDate(false);
    // Android fires onChange on cancel too; only apply it when the user actually confirmed.
    if (event.type !== 'set' || !selected) return;
    if (mode === 'date') {
      onChange(selected.toISOString());
      return;
    }
    const merged = new Date(current);
    merged.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    onChange(merged.toISOString());
    if (mode === 'datetime') setShowTime(true);
  };

  const onPickTime = (event: DateTimePickerEvent, selected?: Date) => {
    setShowTime(false);
    if (event.type !== 'set' || !selected) return;
    const merged = new Date(value ? new Date(value) : current);
    merged.setHours(selected.getHours(), selected.getMinutes());
    onChange(merged.toISOString());
  };

  const display = value
    ? mode === 'date'
      ? dayjs(value).format('DD MMM YYYY')
      : mode === 'time'
        ? dayjs(value).format('hh:mm A')
        : dayjs(value).format('DD MMM YYYY, hh:mm A')
    : 'Not set';

  return (
    <View style={styles.row}>
      <Text variant="bodyMedium" style={styles.label}>
        {label}
      </Text>
      <View style={styles.actions}>
        <Button mode="outlined" compact onPress={() => setShowDate(true)} icon={mode === 'time' ? 'clock-outline' : 'calendar-blank-outline'}>
          {display}
        </Button>
        {value ? (
          <Button compact mode="text" onPress={() => onChange(null)}>
            Clear
          </Button>
        ) : null}
      </View>
      {showDate && (
        <DateTimePicker value={current} mode={mode === 'time' ? 'time' : 'date'} onChange={onPickDate} />
      )}
      {showTime && <DateTimePicker value={current} mode="time" onChange={onPickTime} />}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { marginBottom: 14 },
  label: { marginBottom: 6, color: c.textMuted },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
}));
